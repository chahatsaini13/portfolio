// ─────────────────────────────────────────────────────────────
// ALL your content lives here. Edit this file, not the components.
// Anything set to null (links) is simply hidden on the site until
// you fill it in — so nothing broken ever shows up.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: "Chahat Saini",
  handle: "chahat",
  role: "Creative AI Engineer",
  tagline:
    "AI × Software Engineering — Building intelligent systems through code, curiosity, and continuous learning.",
  // Lines the hero types out one after another.
  typedLines: [
    "building LLM agents",
    "shipping full-stack AI apps",
    "teaching machines to read emotions",
    "turning curiosity into systems",
  ],
  email: "chahatsaini1309@gmail.com",
  // Put a photo in the /public folder (e.g. public/me.jpg) and set photo: "/me.jpg"
  // to show a polaroid-style picture in the hero. null = hidden.
  photo: null,
  // Tilted "sticker" pills in the hero — change to whatever feels like you.
  stickers: ["LLM agents", "full-stack", "curious by default", "coffee + code"],
  links: {
    github: "https://github.com/chahatsaini13",
    linkedin: "https://www.linkedin.com/in/chahat-saini-182716287/",
    leetcode: "https://leetcode.com/u/Chahat_Saini13/",
    geeksforgeeks: "https://www.geeksforgeeks.org/profile/chahatsa20fg",
  },
  education: {
    degree: "B.Tech (Mathematics & Computing)",
    school: "Netaji Subhas University of Technology (NSUT)",
    years: "2023 — 2027",
  },
  certifications: ["Introduction to Machine Learning — Teachnook"],
};

// Rule: no invented numbers. Add real metrics only when you have them.
export const projects = [
  {
    id: "guardian",
    code: "No. 01",
    name: "Agentic Portfolio Guardian",
    kind: "Multi-agent · LLM · Finance",
    summary:
      "A multi-agent system that keeps re-checking an investor's stock thesis against live fundamentals, financial news and market conditions, using a locally hosted LLM.",
    highlights: [
      "Replaced keyword-based news filtering with a contrastive embedding-based relevance filter",
      "Runs on a locally hosted LLM through Ollama",
      "Dependency-light design: every agent is independently testable before orchestration",
    ],
    stack: ["Python", "LangGraph", "Ollama", "sentence-transformers", "yfinance", "NewsAPI"],
    github: "https://github.com/chahatsaini13/Agentic-Portfolio-Guardian",
    live: "https://agentic-portfolio-guardian.onrender.com",
  },
  {
    id: "moodmatch",
    code: "No. 02",
    name: "MoodMatch — AI Moodboard Creator",
    kind: "Emotion AI · Full-stack",
    summary:
      "Type how you feel; MoodMatch detects the underlying emotion and generates a personalised, downloadable moodboard in real time.",
    highlights: [
      "Emotion classification with a fine-tuned Transformer (trained by a teammate) plus Groq LLM verification and fallback handling",
      "Serverless backend that curates emotion-specific design elements and fetches images from external APIs",
      "I built the full frontend",
    ],
    stack: ["Python", "Transformers", "Hugging Face", "Groq API", "Pillow", "JavaScript", "Vercel", "Pexels API"],
    github: "https://github.com/chahatsaini13/Moodmatch",
    live: "https://moodmatch-rho.vercel.app/",
  },
  {
    id: "bestu",
    code: "No. 03",
    name: "Chief Bestu",
    kind: "Full-stack · LLM gateway",
    summary:
      "A full-stack AI chat app with a React frontend and FastAPI backend, built around a LiteLLM layer that handles API-key failover and response caching.",
    highlights: [
      "SQLite-backed chat storage",
      "LiteLLM key failover so a failing key doesn't take the chat down",
      "Response caching layer",
    ],
    stack: ["React", "FastAPI", "SQLite", "LiteLLM"],
    github: "https://github.com/chahatsaini13/chief-bestu",
    live: "https://chief-bestu.onrender.com",
  },
];

export const skills = [
  { group: "Languages", items: ["Python", "C++", "SQL", "JavaScript", "HTML", "CSS"] },
  { group: "AI / ML", items: ["LLM apps", "LangGraph agents", "Ollama", "Hugging Face", "sentence-transformers", "ML fundamentals"] },
  { group: "Data", items: ["Pandas", "NumPy", "SQL", "Database design & normalization"] },
  { group: "Build & ship", items: ["React", "FastAPI", "GitHub", "Vercel"] },
  { group: "Core CS", items: ["DSA", "OOP", "Problem solving"] },
];
