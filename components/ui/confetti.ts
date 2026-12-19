/**
 * A small, dependency-free confetti burst for correct answers.
 *
 * Creates a temporary full-screen canvas above the page, launches pieces upward
 * from a point (viewport coordinates), and removes itself when they've fallen.
 * Does nothing under reduced motion (OS setting or the in-app preference).
 */

const COLORS = ["#FF6333", "#A3FFBF", "#F3F0E7", "#FFB199", "#FFD166"];

interface Piece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  w: number;
  h: number;
  color: string;
  shape: "rect" | "dot";
  wobble: number;
}

function reducedMotion(): boolean {
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.dataset.reducedMotion === "true"
  );
}

export function fireConfetti(origin: { x: number; y: number }, count = 110): void {
  if (typeof window === "undefined" || reducedMotion()) return;

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100vw",
    height: "100vh",
    pointerEvents: "none",
    zIndex: "9999",
  });
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    return;
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const pieces: Piece[] = Array.from({ length: count }, () => {
    // Fan upward: angles between roughly 200° and 340° (i.e. up-left to up-right).
    const angle = (-Math.PI / 2) + (Math.random() - 0.5) * Math.PI * 0.95;
    const speed = 7 + Math.random() * 9;
    return {
      x: origin.x,
      y: origin.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.4,
      w: 6 + Math.random() * 6,
      h: 3 + Math.random() * 4,
      color: COLORS[Math.floor(Math.random() * COLORS.length)]!,
      shape: Math.random() < 0.25 ? "dot" : "rect",
      wobble: Math.random() * Math.PI * 2,
    };
  });

  const start = performance.now();
  let last = start;
  const DURATION = 2600;

  const frame = (now: number) => {
    const dt = Math.min(32, now - last) / 16.67; // in 60fps frames
    last = now;
    const age = now - start;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (const p of pieces) {
      p.vy += 0.32 * dt; // gravity
      p.vx *= 0.985 ** dt; // air drag
      p.vy *= 0.985 ** dt;
      p.wobble += 0.12 * dt;
      p.x += (p.vx + Math.sin(p.wobble) * 0.6) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      const fade = age > DURATION - 600 ? Math.max(0, (DURATION - age) / 600) : 1;
      ctx.globalAlpha = fade;
      ctx.fillStyle = p.color;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      if (p.shape === "dot") {
        ctx.beginPath();
        ctx.arc(0, 0, p.h * 0.7, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Flip-scale on Y fakes the piece tumbling in 3D.
        ctx.scale(1, Math.cos(p.wobble * 1.6));
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    if (age < DURATION) requestAnimationFrame(frame);
    else canvas.remove();
  };
  requestAnimationFrame(frame);
}

/** Convenience: burst from the center of an element. */
export function fireConfettiFrom(el: Element | null, count?: number): void {
  if (!el) return;
  const r = el.getBoundingClientRect();
  fireConfetti({ x: r.left + r.width / 2, y: r.top + r.height / 2 }, count);
}
