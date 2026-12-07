import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { profile, projects, skills } from "./data/projects.js";
import Boot, { shouldBoot, markBooted } from "./components/Boot.jsx";
import ParticleField from "./components/ParticleField.jsx";
import { Typed, Scramble } from "./components/TextFx.jsx";
import ProjectCard from "./components/ProjectCard.jsx";
import AskTerminal from "./components/AskTerminal.jsx";
import CommandPalette from "./components/CommandPalette.jsx";
import CursorFx from "./components/CursorFx.jsx";
import { safeGet, safeSet } from "./utils.js";

// Fade-up wrapper used for section headings.
const Reveal = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-60px" }}
    transition={{ duration: 0.5 }}
  >
    {children}
  </motion.div>
);

const goTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
const openLink = (url) => window.open(url, "_blank", "noopener");

export default function App() {
  const [booting, setBooting] = useState(() => shouldBoot());
  const [simple, setSimple] = useState(() => safeGet("localStorage", "simpleView") === "1");
  const [paletteOpen, setPaletteOpen] = useState(false);

  const finishBoot = useCallback(() => { markBooted(); setBooting(false); }, []);

  // "simple" class on <html> switches off all heavy effects (see styles.css)
  useEffect(() => {
    document.documentElement.classList.toggle("simple", simple);
    safeSet("localStorage", "simpleView", simple ? "1" : "0");
  }, [simple]);

  // Ctrl/Cmd + K toggles the command palette
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const commands = useMemo(
    () => [
      { label: "Go to Projects", hint: "section", run: () => goTo("projects") },
      { label: "Chat with Chahat's AI", hint: "section", run: () => goTo("ask") },
      { label: "Go to Skills", hint: "section", run: () => goTo("skills") },
      { label: "Go to About", hint: "section", run: () => goTo("about") },
      { label: "Contact", hint: "section", run: () => goTo("contact") },
      { label: "Open GitHub", hint: "link ↗", run: () => openLink(profile.links.github) },
      { label: "Open LinkedIn", hint: "link ↗", run: () => openLink(profile.links.linkedin) },
      { label: "Open LeetCode", hint: "link ↗", run: () => openLink(profile.links.leetcode) },
      { label: "Send email", hint: "mailto", run: () => (window.location.href = `mailto:${profile.email}`) },
      { label: simple ? "Switch to full view" : "Switch to simple view", hint: "toggle", run: () => setSimple((s) => !s) },
    ],
    [simple]
  );

  return (
    <>
      {!simple && <CursorFx />}
      {booting && <Boot onDone={finishBoot} />}
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} commands={commands} />

      <header className="nav">
        <div className="container nav-inner">
          <a href="#home" className="logo">chahat<span>✦</span>saini</a>
          <nav className="nav-links">
            <a href="#projects">work</a>
            <a href="#ask">ask me</a>
            <a href="#skills">skills</a>
            <a href="#about">about</a>
            <a href="#contact">contact</a>
          </nav>
          <div className="nav-actions">
            <button className="chip-btn" onClick={() => setPaletteOpen(true)} aria-label="Open command palette">⌘K</button>
            <button className={`chip-btn ${simple ? "on" : ""}`} onClick={() => setSimple((s) => !s)} aria-pressed={simple}>
              simple view
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* ── HERO ── */}
        <section id="home" className="hero" style={{ padding: 0 }}>
          {!simple && <ParticleField />}
          <div className={`container hero-inner ${profile.photo ? "has-photo" : ""}`}>
            <div>
              <span className="hero-status"><i className="dot" /> open to internships · AI & LLM engineering</span>
              <h1><Scramble text={profile.name} /></h1>
              <Typed lines={profile.typedLines} />
              <p className="hero-tag">{profile.tagline}</p>
              <div className="cta-row">
                <button className="btn primary" onClick={() => goTo("projects")}>see my work ✦</button>
                <button className="btn" onClick={() => goTo("ask")}>chat with my AI</button>
              </div>
              <div className="stickers">
                {profile.stickers.map((s) => <span className="sticker" key={s}>{s}</span>)}
              </div>
              <div className="hero-links">
                <a href={profile.links.github} target="_blank" rel="noreferrer">github ↗</a>
                <a href={profile.links.linkedin} target="_blank" rel="noreferrer">linkedin ↗</a>
                <a href={profile.links.leetcode} target="_blank" rel="noreferrer">leetcode ↗</a>
              </div>
            </div>

            {profile.photo && (
              <figure className="polaroid">
                <img src={profile.photo} alt={`${profile.name} portrait`} />
                <figcaption>hi, i'm chahat ✦</figcaption>
              </figure>
            )}
          </div>
        </section>

        {/* ── PROJECTS ── */}
        <section id="projects">
          <div className="container">
            <Reveal>
              <div className="sec-label">01 — selected work</div>
              <h2 className="sec-title">Things I've <em>built</em></h2>
            </Reveal>
            <div className="grid-projects">
              {projects.map((p, i) => <ProjectCard key={p.id} project={p} index={i} />)}
            </div>
          </div>
        </section>

        {/* ── ASK CHAHAT ── */}
        <section id="ask">
          <div className="container">
            <Reveal>
              <div className="sec-label">02 — live demo</div>
              <h2 className="sec-title">Don't read it. <em>Ask it.</em></h2>
            </Reveal>
            <AskTerminal />
          </div>
        </section>

        {/* ── SKILLS ── */}
        <section id="skills">
          <div className="container">
            <Reveal>
              <div className="sec-label">03 — skills</div>
              <h2 className="sec-title">What's in my <em>toolkit</em></h2>
            </Reveal>
            <div className="grid-skills">
              {skills.map((g) => (
                <div className="skill-box" key={g.group}>
                  <h4>{g.group}</h4>
                  <div className="tags" style={{ marginTop: 0 }}>
                    {g.items.map((s) => <span className="tag" key={s}>{s}</span>)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── ABOUT ── */}
        <section id="about">
          <div className="container">
            <Reveal>
              <div className="sec-label">04 — about</div>
              <h2 className="sec-title">Education & <em>learning</em></h2>
            </Reveal>
            <div className="about-grid">
              <div className="about-card">
                <h4>EDUCATION</h4>
                <p><b>{profile.education.degree}</b><br />{profile.education.school}<br />{profile.education.years}</p>
              </div>
              <div className="about-card">
                <h4>CERTIFICATIONS</h4>
                <p>{profile.certifications.join(" · ")}</p>
              </div>
              <div className="about-card">
                <h4>PROBLEM SOLVING</h4>
                <p>
                  I practise DSA on{" "}
                  <a href={profile.links.leetcode} target="_blank" rel="noreferrer"><b>LeetCode ↗</b></a> and{" "}
                  <a href={profile.links.geeksforgeeks} target="_blank" rel="noreferrer"><b>GeeksforGeeks ↗</b></a>.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── CONTACT ── */}
        <section id="contact" className="contact">
          <div className="container">
            <Reveal>
              <div className="sec-label">05 — say hi</div>
              <p className="big" style={{ margin: "0.6rem 0" }}>
                Let's build something <em>intelligent</em> &amp; beautiful.
              </p>
              <p style={{ color: "var(--muted)" }}>{profile.email}</p>
              <div className="cta-row">
                <a className="btn primary" href={`mailto:${profile.email}`}>email me ✦</a>
                <a className="btn" href={profile.links.linkedin} target="_blank" rel="noreferrer">linkedin ↗</a>
                <a className="btn" href={profile.links.github} target="_blank" rel="noreferrer">github ↗</a>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer>
        © {new Date().getFullYear()} Chahat Saini ✦ built with React + Vite ✦ press ⌘/Ctrl + K
      </footer>
    </>
  );
}
