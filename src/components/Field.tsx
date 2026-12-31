"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Pause, Play } from "lucide-react";

type P = [number, number, number];
const SIGNALS = ["#ff4d97", "#ffffff", "#ffb3d1", "#e0247a"];
const FORMS = ["Sequence helix", "Knowledge sphere", "Retrieval loop"];
const rand = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const ease = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };

/**
 * The hero visual: scattered points gather into a structure that keeps changing form,
 * with signals travelling along its connections; scrolling settles it into layers.
 * Plain 2D canvas with a hand-rolled projection, so there is no WebGL dependency.
 */
export default function Field() {
  const ref = useRef<HTMLCanvasElement>(null);
  const control = useRef({ next: () => {}, toggle: () => {} });
  const [form, setForm] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const n = innerWidth < 700 ? 220 : 420;

    const scatter: P[] = [], layers: P[] = [];
    const shapes: P[][] = [[], [], []];
    const side = Math.ceil(Math.sqrt(n / 4));
    for (let i = 0; i < n; i++) {
      scatter.push([(rand(i, 1) - 0.5) * 3.8, (rand(i, 2) - 0.5) * 3.2, (rand(i, 3) - 0.5) * 3.2]);
      const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996;
      shapes[1].push([Math.cos(a) * r, y, Math.sin(a) * r]);
      const u = (i / n) * Math.PI * 2, v = i * 2.39996, R = 0.86 + 0.34 * Math.cos(v);
      shapes[2].push([Math.cos(u) * R, 0.34 * Math.sin(v), Math.sin(u) * R]);
      const s = i % 2, h = i / n, w = h * Math.PI * 5 + s * Math.PI;
      const rung = i % 14 === 0 ? rand(i, 4) * 2 - 1 : 1;
      shapes[0].push([Math.cos(w) * 0.62 * rung, (h - 0.5) * 2.3, Math.sin(w) * 0.62 * rung]);
      const l = i % 4, j = Math.floor(i / 4);
      layers.push([((j % side) / (side - 1) - 0.5) * 1.8, (l - 1.5) * 0.54, (Math.floor(j / side) / (side - 1) - 0.5) * 1.8]);
    }
    const connect = (pts: P[]) => {
      const edges: [number, number][] = [];
      for (let i = 0; i < n; i++) {
        pts.map((p, j) => [j, Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2])])
          .filter(([j]) => j > i)
          .sort((a, b) => a[1] - b[1])
          .slice(0, 2)
          .forEach(([j, d]) => d < 0.42 && edges.push([i, j]));
      }
      return edges;
    };
    const edges = shapes.map(connect);

    let w = 0, h = 0, frame = 0, visible = true, held = false;
    let mx = 0, my = 0, tx = 0, ty = 0, px = -999, py = -999;
    let current = 0, previous = 0, changed = -1e9, age = 0, clock = 0, last = performance.now();
    const screen: [number, number, number][] = new Array(n);

    const go = () => {
      previous = current; current = (current + 1) % shapes.length;
      changed = clock; age = 0;
      setForm(current);
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock += still || held ? 0 : dt;
      age += still || held ? 0 : dt;
      if (age > 7) go();
      const gather = still ? 1 : ease((clock - 1.1) / 2.6);
      const mix = still ? 1 : ease((clock - changed) / 1.8);
      const morph = still ? 0 : ease(scrollY / (h * 1.1));
      mx += (tx - mx) * 0.06; my += (ty - my) * 0.06;
      const ry = clock * 0.16 + mx * 0.9 + 0.5, rx = 0.34 + my * 0.5;
      const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
      const scale = Math.min(w, h) * 0.36;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < n; i++) {
        // Stagger each point so a change of form ripples through the cloud.
        const m = still ? 1 : ease(mix * 1.6 - rand(i, 7) * 0.6);
        const burst = still ? 0 : Math.sin(m * Math.PI) * 0.22;
        const p = [0, 1, 2].map((k) => {
          const shape = shapes[previous][i][k] + (shapes[current][i][k] - shapes[previous][i][k]) * m;
          const a = scatter[i][k] + (shape * (1 + burst) - scatter[i][k]) * gather;
          return a + (layers[i][k] - a) * morph;
        });
        const x = p[0] * cy - p[2] * sy, z0 = p[0] * sy + p[2] * cy;
        const y = p[1] * cx - z0 * sx, z = p[1] * sx + z0 * cx;
        const f = 3.2 / (3.2 + z);
        let X = w / 2 + x * f * scale, Y = h / 2 + y * f * scale;
        const d = Math.hypot(X - px, Y - py);
        if (d < 140 && d > 0) { const push = (1 - d / 140) ** 2 * 48; X += ((X - px) / d) * push; Y += ((Y - py) / d) * push; }
        screen[i] = [X, Y, f];
      }

      const net = edges[current];
      const strength = gather * mix * (1 - morph * 0.6);
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = `rgba(255,150,195,${0.42 * strength})`;
      ctx.beginPath();
      for (const [a, b] of net) { ctx.moveTo(screen[a][0], screen[a][1]); ctx.lineTo(screen[b][0], screen[b][1]); }
      ctx.stroke();

      // Links from the pointer to the points around it.
      ctx.strokeStyle = "rgba(255,255,255,.5)";
      ctx.beginPath();
      for (const [X, Y] of screen) if (Math.hypot(X - px, Y - py) < 150) { ctx.moveTo(px, py); ctx.lineTo(X, Y); }
      ctx.stroke();

      // Signals travelling along connections.
      if (!still && net.length) {
        ctx.lineWidth = 2.2;
        for (let k = 0; k < 34; k++) {
          const lap = clock * (0.55 + rand(k, 5) * 0.5) + rand(k, 6);
          const [a, b] = net[Math.floor(rand(k, Math.floor(lap) + 9) * net.length)];
          const t = lap % 1, t0 = Math.max(0, t - 0.45);
          const at = (q: number) => [screen[a][0] + (screen[b][0] - screen[a][0]) * q, screen[a][1] + (screen[b][1] - screen[a][1]) * q];
          const [x0, y0] = at(t0), [x1, y1] = at(t);
          const tone = SIGNALS[k % SIGNALS.length];
          ctx.globalAlpha = strength;
          ctx.strokeStyle = tone;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
          ctx.fillStyle = tone;
          ctx.beginPath(); ctx.arc(x1, y1, 2.8, 0, 6.283); ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      screen.forEach(([X, Y, f], i) => {
        const hot = i % 23 === 0;
        ctx.fillStyle = hot ? SIGNALS[(i / 23) % SIGNALS.length] : i % 4 === 0 ? "#ff6fac" : "#ffffff";
        ctx.globalAlpha = Math.min(1, Math.max(0.15, (f - 0.6) * 1.7));
        ctx.beginPath();
        ctx.arc(X, Y, (hot ? 5 + Math.sin(clock * 2 + i) : 2.3) * f, 0, 6.283);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      if (!still && visible) frame = requestAnimationFrame(draw);
    };

    const run = () => { cancelAnimationFrame(frame); last = performance.now(); frame = requestAnimationFrame(draw); };
    control.current = {
      next: () => { go(); if (still) run(); },
      toggle: () => { held = !held; setPaused(held); },
    };
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      run();
    };
    const move = (e: PointerEvent) => {
      if (still || e.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      px = e.clientX - box.left; py = e.clientY - box.top;
      tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5;
    };
    const ro = new ResizeObserver(size);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(frame); if (visible) run(); });
    io.observe(canvas);
    addEventListener("pointermove", move);
    return () => { cancelAnimationFrame(frame); ro.disconnect(); io.disconnect(); removeEventListener("pointermove", move); };
  }, []);

  return (
    <div className="w-full min-w-0">
      <div className="relative h-[36svh] w-full lg:h-[calc(100svh-11rem)]">
        <canvas ref={ref} aria-hidden className="relative h-full w-full" onClick={() => control.current.next()} />
      </div>
      <div className="mt-3 flex items-center justify-center gap-3">
        <button onClick={() => control.current.toggle()} aria-label={paused ? "Play animation" : "Pause animation"} className="round motion-reduce:hidden">
          {paused ? <Play size={14} /> : <Pause size={14} />}
        </button>
        <span className="meta min-w-40 text-center" aria-hidden><span key={form} className="swap">{FORMS[form]}</span></span>
        <button onClick={() => control.current.next()} aria-label="Show next form" className="round"><ArrowRight size={15} /></button>
      </div>
    </div>
  );
}
