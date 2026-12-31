"use client";
import { useEffect, useRef, useState } from "react";

/** Headline whose words rise into place when scrolled into view. */
export function Words({ text }: { text: string }) {
  return (
    <span className="words">
      {text.split(" ").map((w, i) => (
        <span key={i}><span className="w"><span style={{ transitionDelay: `${i * 55}ms` }}>{w}</span></span>{" "}</span>
      ))}
    </span>
  );
}

/** Counts up to the number inside a string such as "≈92%". The server renders the true value. */
export function CountUp({ value }: { value: string }) {
  const [shown, setShown] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const m = value.match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
    const el = ref.current;
    if (!m || !el || value.startsWith("Top") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const [, before, num, after] = m;
    const places = num.split(".")[1]?.length ?? 0;
    let frame = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / 1400);
        setShown(t === 1 ? value : before + (Number(num) * (1 - (1 - t) ** 3)).toFixed(places) + after);
        if (t < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(frame); setShown(value); };
  }, [value]);

  return (
    <span ref={ref} className="tabular-nums">
      <span aria-hidden>{shown}</span><span className="sr-only">{value}</span>
    </span>
  );
}
