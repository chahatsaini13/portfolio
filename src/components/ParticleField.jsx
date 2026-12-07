import { useEffect, useRef } from "react";

// Floating "constellation": soft rose/lilac dots linked by faint lines,
// plus twinkling 4-point sparkles. The cursor gently pulls things toward it.
// Pauses itself when scrolled out of view.
const COLORS = ["245,183,189", "226,166,186", "182,167,194", "255,126,182"];

// Draw a 4-point sparkle star centred at (x, y) with "radius" r.
function sparkle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

export default function ParticleField() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, dpr = 1, raf = 0, running = true, t = 0;
    let particles = [];
    const mouse = { x: -9999, y: -9999 };

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // fewer particles on small screens = smoother on phones
      const n = Math.min(w < 700 ? 34 : 70, Math.floor((w * h) / 16000));
      particles = Array.from({ length: n }, () => {
        const star = Math.random() < 0.28; // ~1 in 4 is a sparkle
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          r: star ? Math.random() * 4 + 4 : Math.random() * 1.5 + 0.8,
          star,
          phase: Math.random() * Math.PI * 2,
          rgb: COLORS[Math.floor(Math.random() * COLORS.length)],
        };
      });
    }

    function frame() {
      if (!running) return;
      t += 0.02;
      ctx.clearRect(0, 0, w, h);
      const LINK = 120;

      for (const p of particles) {
        // gentle pull toward the cursor
        const dx = mouse.x - p.x, dy = mouse.y - p.y;
        const d = Math.hypot(dx, dy);
        if (d < 170) { p.vx += (dx / d) * 0.012; p.vy += (dy / d) * 0.012; }
        p.vx *= 0.99; p.vy *= 0.99;
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        if (p.star) {
          // twinkle: opacity + size breathe with a sine wave
          const tw = 0.55 + 0.45 * Math.sin(t * 2 + p.phase);
          ctx.fillStyle = `rgba(${p.rgb},${0.35 + tw * 0.55})`;
          sparkle(ctx, p.x, p.y, p.r * (0.7 + tw * 0.5));
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.rgb},0.75)`;
          ctx.fill();
        }
      }

      // connect nearby dots (skip sparkles so lines stay delicate)
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        if (a.star) continue;
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          if (b.star) continue;
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK) {
            ctx.strokeStyle = `rgba(226,166,186,${(1 - d / LINK) * 0.25})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(frame);
    }

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const onLeave = () => { mouse.x = mouse.y = -9999; };

    resize();
    frame();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseleave", onLeave);

    // stop animating when the hero is off-screen (saves battery)
    const io = new IntersectionObserver(([entry]) => {
      running = entry.isIntersecting;
      if (running) { cancelAnimationFrame(raf); frame(); }
    });
    io.observe(canvas);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" />;
}
