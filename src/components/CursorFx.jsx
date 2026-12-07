import { useEffect, useRef } from "react";

// Two cursor effects in one component:
//  1. BACKGROUND COLOUR: the glow behind the page follows the cursor, and its
//     colour slides through the palette (wine → pink → blush → lilac) depending
//     on where the cursor is. This works by writing CSS variables
//     (--bgx, --bgy, --glow, --base) that styles.css reads.
//  2. PIXEL TRAIL: moving the cursor stamps chunky square "pixels" onto a
//     canvas; they fade out. Each pixel keeps the colour of where it was stamped.
//
// Skipped on touch devices (no cursor) and when the user prefers reduced motion.

const STOPS = [
  [160, 40, 100], // deep wine-pink
  [255, 126, 182], // hot pink
  [245, 183, 189], // blush
  [182, 167, 194], // petal lilac
];
const BASE_A = [19, 4, 11]; // dark burgundy-black
const BASE_B = [17, 7, 27]; // dark plum

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const mixRgb = (a, b, f) => a.map((v, k) => Math.round(v + (b[k] - v) * f));

// t in 0..1 → a colour along the palette
function palette(t) {
  const s = clamp01(t) * (STOPS.length - 1);
  const i = Math.min(Math.floor(s), STOPS.length - 2);
  return mixRgb(STOPS[i], STOPS[i + 1], s - i);
}

export default function CursorFx() {
  const ref = useRef(null);

  useEffect(() => {
    const noHover = !window.matchMedia("(hover: hover)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (noHover || reduced) return;

    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const root = document.documentElement;
    const CELL = 16; // size of one "pixel" in px — make bigger for chunkier pixels
    let w = 0, h = 0, raf = 0, last = null;
    const cells = new Map(); // "cx,cy" -> { cx, cy, life, rgb }
    const target = { x: 0.2, y: 0 }; // cursor position, 0..1
    const cur = { x: 0.2, y: 0 }; // eased position the background follows

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }

    function addCell(cx, cy, life, rgb) {
      const key = `${cx},${cy}`;
      const existing = cells.get(key);
      if (!existing || existing.life < life) cells.set(key, { cx, cy, life, rgb });
    }

    // Stamp a small chunky cluster of pixels around a point.
    function stamp(px, py) {
      const rgb = palette(px / w + (Math.random() - 0.5) * 0.12);
      const cx = Math.floor(px / CELL), cy = Math.floor(py / CELL);
      addCell(cx, cy, 1, rgb);
      for (let dx = -2; dx <= 2; dx++) {
        for (let dy = -2; dy <= 2; dy++) {
          if ((dx || dy) && Math.hypot(dx, dy) <= 2.2 && Math.random() < 0.3) {
            addCell(cx + dx, cy + dy, 0.45 + Math.random() * 0.4, rgb);
          }
        }
      }
    }

    function onMove(e) {
      const x = e.clientX, y = e.clientY;
      target.x = x / w;
      target.y = y / h;
      if (last) {
        // fill the gap between mouse events so fast movement leaves no holes
        const steps = Math.min(60, Math.max(1, Math.ceil(Math.hypot(x - last.x, y - last.y) / CELL)));
        for (let i = 1; i <= steps; i++) {
          stamp(last.x + ((x - last.x) * i) / steps, last.y + ((y - last.y) * i) / steps);
        }
      } else {
        stamp(x, y);
      }
      last = { x, y };
      kick();
    }
    const onLeave = () => { last = null; };

    function frame() {
      raf = 0;

      // 1) ease the background colour/position toward the cursor
      cur.x += (target.x - cur.x) * 0.06;
      cur.y += (target.y - cur.y) * 0.06;
      root.style.setProperty("--bgx", `${(cur.x * 100).toFixed(1)}%`);
      root.style.setProperty("--bgy", `${(cur.y * 100).toFixed(1)}%`);
      root.style.setProperty("--glow", palette(cur.x).join(","));
      root.style.setProperty("--base", mixRgb(BASE_A, BASE_B, clamp01(cur.x)).join(","));

      // 2) draw + fade the pixel trail
      ctx.clearRect(0, 0, w, h);
      for (const [key, c] of cells) {
        c.life -= 0.016;
        if (c.life <= 0) { cells.delete(key); continue; }
        ctx.fillStyle = `rgba(${c.rgb.join(",")},${(Math.min(1, c.life * 0.85)).toFixed(3)})`;
        ctx.fillRect(c.cx * CELL, c.cy * CELL, CELL - 1, CELL - 1); // -1 leaves a thin pixel-grid gap
      }

      // keep animating only while something is still moving or fading
      const settled = Math.abs(target.x - cur.x) < 0.001 && Math.abs(target.y - cur.y) < 0.001;
      if (cells.size > 0 || !settled) raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(frame); }

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMove);
    document.addEventListener("mouseleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      // hand the colours back to the CSS defaults
      ["--bgx", "--bgy", "--glow", "--base"].forEach((v) => root.style.removeProperty(v));
    };
  }, []);

  return <canvas ref={ref} className="cursor-fx" aria-hidden="true" />;
}
