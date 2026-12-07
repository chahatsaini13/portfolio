// Vercel serverless function → POST /api/chat
//
// What it does (this is also your interview talking point):
//  1. Validates input + rate-limits per IP
//  2. Answers repeat questions from an in-memory cache
//  3. Calls Groq's OpenAI-compatible API, trying several API keys and
//     several models in order (failover) until one works
//  4. Grounds the model ONLY on data from src/data/projects.js
//
// Env vars (set them in Vercel → Project → Settings → Environment Variables):
//   GROQ_API_KEY      required
//   GROQ_API_KEY_2    optional backup key (used if the first one fails)
//   GROQ_MODEL        optional, overrides the first model tried
//
// Keys live ONLY here on the server. They never reach the browser.

import { profile, projects, skills } from "../src/data/projects.js";

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
// Tried in order. Model names change over time — check console.groq.com/docs/models
const MODELS = [process.env.GROQ_MODEL, "llama-3.3-70b-versatile", "llama-3.1-8b-instant"].filter(Boolean);

// ── Knowledge base: built from the same data the site displays ──
const KB = [
  `Name: ${profile.name}. Role: ${profile.role}. Tagline: ${profile.tagline}`,
  `Education: ${profile.education.degree}, ${profile.education.school}, ${profile.education.years}.`,
  `Certifications: ${profile.certifications.join("; ")}.`,
  `Contact email: ${profile.email}. GitHub: ${profile.links.github}. LinkedIn: ${profile.links.linkedin}.`,
  ...projects.map(
    (p) =>
      `Project "${p.name}" (${p.kind}): ${p.summary} Highlights: ${p.highlights.join("; ")}. Stack: ${p.stack.join(", ")}.`
  ),
  ...skills.map((g) => `Skills — ${g.group}: ${g.items.join(", ")}.`),
].join("\n");

const SYSTEM_PROMPT = `You are the assistant on Chahat Saini's portfolio website.
Answer visitors' questions using ONLY the facts below. Rules:
- Greetings and small talk (hi, thanks, how are you) are welcome: reply warmly, then offer to tell them about Chahat's projects, skills or education. If a question about Chahat is not covered by the facts, say you are not sure and suggest emailing Chahat. Gently steer unrelated questions back to her work.
- Never invent metrics, employers, dates, links or achievements.
- Be warm, polite and a little chatty, like a friendly host. Say hi back, thank people, and use light small talk. Keep replies short: 2-5 sentences. Plain text, no markdown.
- Speak about Chahat in the third person.

FACTS:
${KB}`;

// ── Tiny in-memory cache + rate limiter ──
// (Serverless instances are short-lived, so this is "best effort" —
// good enough for a portfolio. For production you'd use Redis/Upstash.)
const cache = new Map(); // key -> { value, expires }
const hits = new Map(); // ip -> [timestamps]
const CACHE_TTL = 10 * 60 * 1000;
const RATE_LIMIT = 12; // requests
const RATE_WINDOW = 60 * 1000; // per minute

function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > RATE_LIMIT;
}

async function callGroq(key, model, question) {
  const res = await fetch(GROQ_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      temperature: 0.5,
      max_tokens: 300,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: question },
      ],
    }),
  });
  if (!res.ok) throw new Error(`groq ${res.status}`);
  const data = await res.json();
  const answer = data.choices?.[0]?.message?.content?.trim();
  if (!answer) throw new Error("empty answer");
  return answer;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const ip = (req.headers["x-forwarded-for"] || "unknown").toString().split(",")[0].trim();
  if (rateLimited(ip)) return res.status(429).json({ error: "Too many requests, slow down." });

  const question = String(req.body?.question || "").trim().slice(0, 300);
  if (!question) return res.status(400).json({ error: "question required" });

  const keys = [process.env.GROQ_API_KEY, process.env.GROQ_API_KEY_2].filter(Boolean);
  if (keys.length === 0) return res.status(503).json({ error: "no API key configured" });

  // 1. cache
  const cacheKey = question.toLowerCase().replace(/\s+/g, " ");
  const cached = cache.get(cacheKey);
  if (cached && cached.expires > Date.now()) {
    return res.status(200).json({ ...cached.value, cached: true, latencyMs: 0 });
  }

  // 2. failover loop: every model × every key, in order
  const started = Date.now();
  let attempts = 0;
  for (const model of MODELS) {
    for (const key of keys) {
      attempts++;
      try {
        const answer = await callGroq(key, model, question);
        const value = { answer, model, failover: attempts > 1 };
        cache.set(cacheKey, { value, expires: Date.now() + CACHE_TTL });
        return res.status(200).json({ ...value, cached: false, latencyMs: Date.now() - started });
      } catch {
        /* try the next key / model */
      }
    }
  }

  // Everything failed → the frontend falls back to its offline knowledge base.
  return res.status(502).json({ error: "all providers failed" });
}
