import { useEffect, useState } from "react";
import { safeGet, safeSet, prefersReducedMotion } from "../utils.js";

const LINES = [
  "✦ waking up chahat's corner of the internet ...",
  "✦ loading: agents · llms · full-stack ... done",
  "✦ sprinkling sparkles ... done",
  "✦ curiosity = max",
  "✦ welcome in.",
];

// Short boot sequence shown once per browser tab. Click or press any key to skip.
export default function Boot({ onDone }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (count >= LINES.length) {
      const t = setTimeout(onDone, 450);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setCount((c) => c + 1), 420);
    return () => clearTimeout(t);
  }, [count, onDone]);

  useEffect(() => {
    const skip = () => onDone();
    window.addEventListener("keydown", skip);
    return () => window.removeEventListener("keydown", skip);
  }, [onDone]);

  return (
    <div className="boot" onClick={onDone} role="presentation">
      <div className="boot-inner">
        {LINES.slice(0, count).map((l, i) => (
          <div key={i} className="boot-line">{l}</div>
        ))}
        <div className="boot-line boot-caret" />
        <div className="boot-hint">click or press any key to skip</div>
      </div>
    </div>
  );
}

// Decide whether to show the boot screen at all.
export function shouldBoot() {
  if (prefersReducedMotion()) return false;
  if (safeGet("sessionStorage", "booted")) return false;
  return true;
}
export function markBooted() {
  safeSet("sessionStorage", "booted", "1");
}
