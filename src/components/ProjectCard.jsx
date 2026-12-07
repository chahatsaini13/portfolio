import { useRef } from "react";
import { motion } from "framer-motion";

// One project "module". Tilts toward the mouse (see --rx / --ry in styles.css).
export default function ProjectCard({ project, index }) {
  const ref = useRef(null);

  function onMove(e) {
    const el = ref.current;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5; // -0.5 .. 0.5
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ry", `${px * 7}deg`);
    el.style.setProperty("--rx", `${-py * 7}deg`);
  }
  function onLeave() {
    ref.current.style.setProperty("--rx", "0deg");
    ref.current.style.setProperty("--ry", "0deg");
  }

  return (
    <motion.article
      ref={ref}
      className="card"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay: index * 0.1 }}
    >
      <div className="card-code">{project.code}</div>
      <h3>{project.name}</h3>
      <div className="card-kind">{project.kind}</div>
      <p>{project.summary}</p>
      <ul>
        {project.highlights.map((h) => <li key={h}>{h}</li>)}
      </ul>
      <div className="tags">
        {project.stack.map((s) => <span className="tag" key={s}>{s}</span>)}
      </div>
      {(project.github || project.live) && (
        <div className="card-links">
          {project.github && <a href={project.github} target="_blank" rel="noreferrer">GitHub ↗</a>}
          {project.live && <a href={project.live} target="_blank" rel="noreferrer">Live demo ↗</a>}
        </div>
      )}
    </motion.article>
  );
}
