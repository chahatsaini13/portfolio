import { useEffect, useRef, useState } from "react";
import { profile, projects, skills } from "../data/projects.js";

const SUGGESTIONS = [
  "What has Chahat built with LangGraph?",
  "Tell me about MoodMatch",
  "What is Chief Bestu?",
  "What are her skills?",
];

// ── Offline fallback ─────────────────────────────────────────
// If the API is unreachable (local dev without `vercel dev`, no API key,
// all models down) the terminal still answers, using plain keyword
// matching over projects.js. A broken demo is worse than a simple one.
function localAnswer(q) {
  const s = q.toLowerCase().trim();
  if (/^(hi|hii+|hello|hey|heyy+|hola|namaste|yo|sup|good (morning|afternoon|evening))\b/.test(s))
    return "Hey there! \u2726 So glad you stopped by. I can tell you about Chahat's projects, skills or education. What are you curious about?";
  if (/\b(thanks|thank you|thx|ty)\b/.test(s))
    return "Aww, you're welcome! \u2726 Ask me anything else about Chahat's work whenever you like.";
  if (/\b(how are you|how's it going|hows it going)\b/.test(s))
    return "I'm doing great, thanks for asking! \u2726 What would you like to know about Chahat's work?";
  if (/\b(who are you|what are you|your name|who is chahat|about (her|chahat))\b/.test(s))
    return `I'm a little AI assistant living on Chahat's portfolio. Chahat is a creative AI engineer and a B.Tech student at NSUT who loves building LLM apps, agents and full-stack products. Ask me about her projects or skills!`;
  if (/\b(bye|goodbye|see you|cya)\b/.test(s))
    return "Bye for now! \u2726 Thanks for visiting, and feel free to email Chahat anytime.";
  const hit = projects.find(
    (p) =>
      s.includes(p.id) ||
      s.includes(p.name.toLowerCase().split(" ")[0]) ||
      p.stack.some((t) => s.includes(t.toLowerCase()))
  );
  if (hit) return `${hit.name}: ${hit.summary}\n\nStack: ${hit.stack.join(", ")}.`;
  if (/skill|stack|tech|know/.test(s))
    return skills.map((g) => `${g.group}: ${g.items.join(", ")}`).join("\n");
  if (/educat|college|nsut|degree|study/.test(s))
    return `${profile.education.degree} at ${profile.education.school} (${profile.education.years}).`;
  if (/contact|email|hire|reach/.test(s)) return `You can reach Chahat at ${profile.email}.`;
  return `Hmm, I'm not sure about that one, but I'd love to help with Chahat's work! Try asking about a project, skills or education — or email ${profile.email}.`;
}

export default function AskTerminal() {
  const [log, setLog] = useState([
    { role: "bot", text: "Hi! ✦ I'm a little AI that only knows what's on this site. Ask me about Chahat's projects, skills or education." },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  // "Under the hood" panel data
  const [meta, setMeta] = useState(null);
  const bodyRef = useRef(null);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: "smooth" });
  }, [log]);

  // Reveals the answer character-by-character for a "streaming" feel.
  function typeOut(text) {
    return new Promise((resolve) => {
      let i = 0;
      setLog((l) => [...l, { role: "bot", text: "" }]);
      const id = setInterval(() => {
        i += 2;
        setLog((l) => {
          const copy = l.slice();
          copy[copy.length - 1] = { role: "bot", text: text.slice(0, i) };
          return copy;
        });
        if (i >= text.length) { clearInterval(id); resolve(); }
      }, 14);
    });
  }

  async function ask(question) {
    const q = question.trim();
    if (!q || busy) return;
    setInput("");
    setBusy(true);
    setLog((l) => [...l, { role: "user", text: q }]);
    const started = performance.now();

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      if (!res.ok) throw new Error(`api ${res.status}`);
      const data = await res.json();
      setMeta({
        mode: "live LLM",
        model: data.model,
        latency: `${data.latencyMs} ms`,
        cache: data.cached ? "HIT" : "MISS",
        failover: data.failover ? "yes" : "no",
      });
      await typeOut(data.answer);
    } catch {
      setMeta({
        mode: "offline KB",
        model: "keyword match",
        latency: `${Math.round(performance.now() - started)} ms`,
        cache: "—",
        failover: "API unreachable",
      });
      await typeOut(localAnswer(q));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ask-grid">
      <div className="term">
        <div className="term-bar"><i /><i /><i /><span>chat with Chahat's AI ✦ grounded on this portfolio only</span></div>
        <div className="term-body" ref={bodyRef} aria-live="polite">
          {log.map((m, i) => <div key={i} className={`msg ${m.role}`}>{m.text}</div>)}
          {busy && <div className="msg bot boot-caret" />}
        </div>
        <div className="suggest">
          {SUGGESTIONS.map((s) => (
            <button key={s} className="chip-btn" onClick={() => ask(s)} disabled={busy}>{s}</button>
          ))}
        </div>
        <form className="term-input" onSubmit={(e) => { e.preventDefault(); ask(input); }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="ask me anything about Chahat's work…"
            maxLength={300}
            aria-label="Ask a question"
          />
          <button type="submit" disabled={busy}>send ✦</button>
        </form>
      </div>

      <aside className="hud">
        <h4>BEHIND THE SCENES ✦</h4>
        <div className="hud-row"><span>mode</span><b className={meta?.mode === "live LLM" ? "good" : ""}>{meta?.mode ?? "idle"}</b></div>
        <div className="hud-row"><span>model</span><b>{meta?.model ?? "—"}</b></div>
        <div className="hud-row"><span>latency</span><b>{meta?.latency ?? "—"}</b></div>
        <div className="hud-row"><span>cache</span><b className={meta?.cache === "HIT" ? "good" : ""}>{meta?.cache ?? "—"}</b></div>
        <div className="hud-row"><span>failover</span><b className={meta?.failover === "yes" ? "warn" : ""}>{meta?.failover ?? "—"}</b></div>
        <p>
          Requests go to a serverless function that tries multiple API keys and models, caches repeat
          questions, and rate-limits visitors. If everything is down, the site falls back to an offline
          knowledge base.
        </p>
      </aside>
    </div>
  );
}
