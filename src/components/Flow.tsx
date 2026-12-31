"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

/** Interactive pipeline diagram: auto-advances while on screen; any step can be selected. */
export default function Flow({ title, steps }: { title: string; steps: string[][] }) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState(false);
  const box = useRef<HTMLElement>(null);

  useEffect(() => {
    setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 });
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !seen) return;
    const id = setInterval(() => setActive((a) => (a + 1) % steps.length), 2600);
    return () => clearInterval(id);
  }, [playing, seen, steps.length]);

  return (
    <figure ref={box} className="border border-ink/15 bg-offwhite p-5 text-ink sm:p-8">
      <figcaption className="mb-6 flex items-center justify-between gap-4">
        <span className="meta">{title}</span>
        <button onClick={() => setPlaying(!playing)} className="grid size-11 shrink-0 place-items-center rounded-full border border-ink/20" aria-label={playing ? "Pause diagram animation" : "Play diagram animation"}>
          {playing ? <Pause size={15} /> : <Play size={15} />}
        </button>
      </figcaption>
      <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
        <ol>
          {steps.map(([name], i) => (
            <li key={name}>
              <button onClick={() => { setActive(i); setPlaying(false); }} aria-pressed={active === i}
                className={`flex w-full items-center gap-4 border px-4 py-3 text-left text-sm transition-colors duration-500 ${active === i ? "border-berry bg-berry text-white" : i < active ? "border-berry/40 bg-berry/10" : "border-ink/15"}`}>
                <span className="font-mono text-xs opacity-70">{String(i + 1).padStart(2, "0")}</span>{name}
              </button>
              {i < steps.length - 1 && (
                <svg aria-hidden width="2" height="14" className="ml-6 block"><line x1="1" y1="0" x2="1" y2="14" stroke="#970747" strokeWidth="2" className="flow-line" /></svg>
              )}
            </li>
          ))}
        </ol>
        <div className="min-h-64 self-center">
          <p className="display text-6xl text-berry/40" aria-hidden>{String(active + 1).padStart(2, "0")}</p>
          <p className="display mt-3 text-2xl">{steps[active][0]}</p>
          <p className="mt-3 text-soft" aria-live={playing ? "off" : "polite"}>{steps[active][1]}</p>
        </div>
      </div>
    </figure>
  );
}
