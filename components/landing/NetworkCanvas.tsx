"use client";

import { useEffect, useRef } from "react";
import { usePreferences } from "@/lib/storage/hooks";
import { createRng } from "@/lib/simulation/random";

/**
 * Procedural hero visual: a network of nodes whose data packets flow toward a
 * dimensional firewall mesh. Orange packets are intercepted at the wall (with a
 * brief flash); cream packets pass through. One cell of the wall is cream — the
 * human layer of defense.
 *
 * Canvas 2D only. Pauses when off-screen or when the tab is hidden; renders a
 * single static frame when reduced motion is requested.
 */

interface Node { x: number; y: number; r: number; side: -1 | 1; phase: number }
interface Edge { a: number; b: number }
interface Packet { from: { x: number; y: number }; to: { x: number; y: number }; t: number; speed: number; threat: boolean; stage: 0 | 1; next?: { x: number; y: number } }
interface Flash { x: number; y: number; t: number }

const ORANGE = "255,99,51";
const CREAM = "243,240,231";

export function NetworkCanvas({ className, density = 1 }: { className?: string; density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { preferences, hydrated } = usePreferences();

  useEffect(() => {
    if (!hydrated) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = preferences.reducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rng = createRng(20260319);
    let w = 0;
    let h = 0;
    let dpr = 1;
    let nodes: Node[] = [];
    let edges: Edge[] = [];
    let wall: { x: number; y: number }[][] = [];
    let packets: Packet[] = [];
    let flashes: Flash[] = [];
    let raf = 0;
    let running = true;
    let visible = true;
    let last = performance.now();
    let spawnAcc = 0;
    let time = 0;

    const COLS = 7;
    const ROWS = 9;

    function buildWall(t: number) {
      // Perspective-projected wall plane, gently rotating around the vertical axis.
      const cx = w / 2;
      const cy = h * 0.5;
      const W = Math.min(w * 0.3, 420);
      const H = Math.min(h * 0.78, 640);
      const angle = -0.55 + Math.sin(t * 0.00018) * 0.06;
      const f = 900;
      wall = [];
      for (let r = 0; r <= ROWS; r++) {
        const row: { x: number; y: number }[] = [];
        for (let c = 0; c <= COLS; c++) {
          const lx = (c / COLS - 0.5) * W;
          const ly = (r / ROWS - 0.5) * H;
          const x3 = lx * Math.cos(angle);
          const z3 = lx * Math.sin(angle);
          const s = f / (f + z3);
          row.push({ x: cx + x3 * s, y: cy + ly * s });
        }
        wall.push(row);
      }
    }

    function build() {
      const rect = canvas!.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.round(Math.min(60, Math.max(18, (w * h) / 26000)) * density);
      nodes = [];
      for (let i = 0; i < count; i++) {
        const side: -1 | 1 = i % 2 === 0 ? -1 : 1;
        const margin = w * 0.22;
        const x = side === -1 ? rng() * (w / 2 - margin) : w / 2 + margin + rng() * (w / 2 - margin);
        nodes.push({ x, y: 40 + rng() * (h - 80), r: 1.2 + rng() * 1.8, side, phase: rng() * Math.PI * 2 });
      }
      edges = [];
      nodes.forEach((n, i) => {
        const near = nodes
          .map((m, j) => ({ j, d: Math.hypot(m.x - n.x, m.y - n.y) }))
          .filter((o) => o.j !== i && nodes[o.j]!.side === n.side)
          .sort((a, b) => a.d - b.d)
          .slice(0, 2);
        for (const o of near) if (o.d < Math.max(w, h) * 0.28 && !edges.some((e) => (e.a === o.j && e.b === i))) edges.push({ a: i, b: o.j });
      });
      buildWall(0);
      packets = [];
      flashes = [];
    }

    function wallPoint(r: number, c: number) {
      return wall[Math.max(0, Math.min(ROWS, r))]![Math.max(0, Math.min(COLS, c))]!;
    }

    function spawn() {
      const left = nodes.filter((n) => n.side === -1);
      const right = nodes.filter((n) => n.side === 1);
      const src = left[Math.floor(rng() * left.length)];
      const dst = right[Math.floor(rng() * right.length)];
      if (!src || !dst) return;
      const r = 1 + Math.floor(rng() * (ROWS - 1));
      const threat = rng() < 0.38;
      packets.push({ from: { x: src.x, y: src.y }, to: wallPoint(r, 0), t: 0, speed: 0.00028 + rng() * 0.00022, threat, stage: 0, next: { x: dst.x, y: dst.y } });
    }

    function draw(dt: number) {
      ctx!.clearRect(0, 0, w, h);
      buildWall(time);

      // Network edges
      ctx!.lineWidth = 1;
      for (const e of edges) {
        const a = nodes[e.a]!;
        const b = nodes[e.b]!;
        ctx!.strokeStyle = `rgba(${ORANGE},0.16)`;
        ctx!.beginPath();
        ctx!.moveTo(a.x, a.y);
        ctx!.lineTo(b.x, b.y);
        ctx!.stroke();
      }
      // Faint links from nodes nearest the wall into the mesh
      for (let i = 0; i < nodes.length; i += 3) {
        const n = nodes[i]!;
        const r = Math.round((n.y / h) * ROWS);
        const p = wallPoint(r, n.side === -1 ? 0 : COLS);
        ctx!.strokeStyle = `rgba(${ORANGE},0.07)`;
        ctx!.beginPath();
        ctx!.moveTo(n.x, n.y);
        ctx!.lineTo(p.x, p.y);
        ctx!.stroke();
      }

      // Firewall mesh: cells, then lines, then vertices
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const human = r === Math.floor(ROWS / 2) && c === Math.floor(COLS / 2);
          const pulse = 0.5 + 0.5 * Math.sin(time * 0.0012 + r * 0.7 + c * 0.45);
          const a = wallPoint(r, c), b = wallPoint(r, c + 1), d = wallPoint(r + 1, c + 1), e = wallPoint(r + 1, c);
          ctx!.fillStyle = human ? `rgba(${CREAM},0.85)` : `rgba(${ORANGE},${0.025 + pulse * 0.05})`;
          ctx!.beginPath();
          const inset = 0.12;
          const lerp = (p: { x: number; y: number }, q: { x: number; y: number }, t: number) => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
          const center = { x: (a.x + d.x) / 2, y: (a.y + d.y) / 2 };
          const pts = [a, b, d, e].map((p) => lerp(p, center, inset));
          ctx!.moveTo(pts[0]!.x, pts[0]!.y);
          for (const p of pts.slice(1)) ctx!.lineTo(p.x, p.y);
          ctx!.closePath();
          ctx!.fill();
          ctx!.strokeStyle = human ? `rgba(${CREAM},0.9)` : `rgba(${ORANGE},0.42)`;
          ctx!.stroke();
        }
      }
      for (let r = 0; r <= ROWS; r++) {
        for (let c = 0; c <= COLS; c++) {
          const p = wallPoint(r, c);
          ctx!.fillStyle = `rgba(${ORANGE},0.55)`;
          ctx!.fillRect(p.x - 1, p.y - 1, 2, 2);
        }
      }

      // Nodes
      for (const n of nodes) {
        const glow = 0.55 + 0.45 * Math.sin(time * 0.0015 + n.phase);
        ctx!.fillStyle = `rgba(${ORANGE},${0.35 + glow * 0.5})`;
        ctx!.beginPath();
        ctx!.arc(n.x, n.y, n.r + 0.6, 0, Math.PI * 2);
        ctx!.fill();
      }

      // Packets
      const nextPackets: Packet[] = [];
      for (const p of packets) {
        p.t += p.speed * dt;
        const x = p.from.x + (p.to.x - p.from.x) * Math.min(p.t, 1);
        const y = p.from.y + (p.to.y - p.from.y) * Math.min(p.t, 1);
        const color = p.threat ? ORANGE : CREAM;
        ctx!.fillStyle = `rgba(${color},0.95)`;
        ctx!.shadowColor = `rgba(${color},0.8)`;
        ctx!.shadowBlur = 8;
        ctx!.beginPath();
        ctx!.arc(x, y, p.threat ? 2.2 : 1.8, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.shadowBlur = 0;
        // short trail
        ctx!.strokeStyle = `rgba(${color},0.25)`;
        ctx!.beginPath();
        const tt = Math.max(0, Math.min(p.t, 1) - 0.06);
        ctx!.moveTo(p.from.x + (p.to.x - p.from.x) * tt, p.from.y + (p.to.y - p.from.y) * tt);
        ctx!.lineTo(x, y);
        ctx!.stroke();

        if (p.t >= 1) {
          if (p.stage === 0) {
            if (p.threat) {
              flashes.push({ x: p.to.x, y: p.to.y, t: 0 });
            } else if (p.next) {
              const exit = wallPoint(Math.round(((p.to.y - wall[0]![0]!.y) / (wall[ROWS]![0]!.y - wall[0]![0]!.y)) * ROWS), COLS);
              nextPackets.push({ from: exit, to: p.next, t: 0, speed: p.speed, threat: false, stage: 1 });
            }
          }
        } else {
          nextPackets.push(p);
        }
      }
      packets = nextPackets;

      // Interception flashes
      flashes = flashes.filter((f) => f.t < 1);
      for (const f of flashes) {
        f.t += dt * 0.0018;
        ctx!.strokeStyle = `rgba(${ORANGE},${0.9 * (1 - f.t)})`;
        ctx!.lineWidth = 1.5;
        ctx!.beginPath();
        ctx!.arc(f.x, f.y, 3 + f.t * 16, 0, Math.PI * 2);
        ctx!.stroke();
        ctx!.lineWidth = 1;
      }
    }

    function frame(now: number) {
      const dt = Math.min(64, now - last);
      last = now;
      time += dt;
      spawnAcc += dt;
      if (spawnAcc > 420 && packets.length < 26) {
        spawn();
        spawnAcc = 0;
      }
      draw(dt);
      if (running && visible) raf = requestAnimationFrame(frame);
    }

    build();
    if (reduce) {
      // Static composition: seed a few packets mid-flight for a meaningful still frame.
      for (let i = 0; i < 10; i++) spawn();
      packets.forEach((p, i) => (p.t = 0.2 + (i % 5) * 0.15));
      draw(0);
    } else {
      raf = requestAnimationFrame(frame);
    }

    const onResize = () => {
      build();
      if (reduce) draw(0);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      const nowVisible = Boolean(entry?.isIntersecting) && !document.hidden;
      if (nowVisible && !visible && !reduce) {
        last = performance.now();
        visible = true;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(frame);
      }
      visible = nowVisible;
    });
    io.observe(canvas);
    const onVis = () => {
      if (document.hidden) visible = false;
      else if (!reduce && !visible) {
        visible = true;
        last = performance.now();
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [hydrated, preferences.reducedMotion, density]);

  return <canvas ref={ref} aria-hidden className={className} />;
}
