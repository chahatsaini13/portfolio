import { useEffect, useMemo, useRef, useState } from "react";

// Ctrl/Cmd + K opens a searchable list of actions.
// `commands` = [{ label, hint, run }] — defined in App.jsx.
export default function CommandPalette({ open, onClose, commands }) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);

  const filtered = useMemo(
    () => commands.filter((c) => c.label.toLowerCase().includes(q.toLowerCase())),
    [q, commands]
  );

  useEffect(() => {
    if (open) {
      setQ("");
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  useEffect(() => { setActive(0); }, [q]);

  if (!open) return null;

  function onKey(e) {
    if (e.key === "Escape") onClose();
    else if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(a + 1, filtered.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === "Enter" && filtered[active]) { filtered[active].run(); onClose(); }
  }

  return (
    <div className="palette-back" onClick={onClose}>
      <div className="palette" onClick={(e) => e.stopPropagation()} onKeyDown={onKey}>
        <input
          ref={inputRef}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="type a command…  (try: projects, github, ask)"
        />
        {filtered.length === 0 ? (
          <div className="none">no matching command</div>
        ) : (
          <ul>
            {filtered.map((c, i) => (
              <li
                key={c.label}
                className={i === active ? "active" : ""}
                onMouseEnter={() => setActive(i)}
                onClick={() => { c.run(); onClose(); }}
              >
                <span>{c.label}</span>
                <span>{c.hint}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
