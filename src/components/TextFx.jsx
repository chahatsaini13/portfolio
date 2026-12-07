import { useEffect, useRef, useState } from "react";

// Types out each string, pauses, deletes it, moves to the next one.
export function Typed({ lines }) {
  const [text, setText] = useState("");
  const state = useRef({ i: 0, j: 0, del: false });

  useEffect(() => {
    let t;
    const tick = () => {
      const s = state.current;
      const full = lines[s.i];
      if (!s.del) {
        s.j++;
        setText(full.slice(0, s.j));
        if (s.j === full.length) { s.del = true; t = setTimeout(tick, 1400); return; }
        t = setTimeout(tick, 55);
      } else {
        s.j--;
        setText(full.slice(0, s.j));
        if (s.j === 0) { s.del = false; s.i = (s.i + 1) % lines.length; t = setTimeout(tick, 350); return; }
        t = setTimeout(tick, 28);
      }
    };
    t = setTimeout(tick, 600);
    return () => clearTimeout(t);
  }, [lines]);

  return (
    <div className="hero-role">
      <span className="prompt">✦ </span>
      {text}
      <span className="boot-caret" />
    </div>
  );
}

// Heading that "decrypts" from random characters into the real text once.
const CHARS = "✦✧·*+~°♡";
export function Scramble({ text }) {
  const [out, setOut] = useState(text);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const total = 22;
    const id = setInterval(() => {
      frame++;
      const reveal = Math.floor((frame / total) * text.length);
      setOut(
        text
          .split("")
          .map((c, i) => (c === " " || i < reveal ? c : CHARS[Math.floor(Math.random() * CHARS.length)]))
          .join("")
      );
      if (frame >= total) { clearInterval(id); setOut(text); }
    }, 40);
    return () => clearInterval(id);
  }, [text]);
  return <>{out}</>;
}
