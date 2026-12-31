"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

// Keep in step with the matching media query in globals.css.
const QUERY = "(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";

/**
 * On large screens, pins the section and turns vertical scrolling into a sideways gallery.
 * Each card fits the screen and rests fully in view; neighbours are off screen until it slides.
 * Elsewhere the children stay in a normal vertical grid.
 */
export default function Rail({ head, children }: { head: React.ReactNode; children: React.ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const go = useRef((_index: number) => {});
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(0);

  useEffect(() => {
    const box = outer.current!, row = track.current!;
    const mq = matchMedia(QUERY);
    const cards = [...row.querySelectorAll<HTMLElement>(":scope > article")];
    const steps = cards.length - 1;
    let distance = 0, width = 0;
    setCount(cards.length);

    const onScroll = () => {
      if (!mq.matches) return;
      const p = Math.min(1, Math.max(0, (64 - box.getBoundingClientRect().top) / (distance || 1)));
      const s = p * steps, i = Math.floor(s);
      // Hold on each card for half of its step, slide during the other half.
      const t = Math.min(1, Math.max(0, (s - i - 0.25) / 0.5));
      const position = i + t * t * (3 - 2 * t);
      row.style.transform = `translate3d(${-position * width}px,0,0)`;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      setIndex(Math.round(position));
    };
    const measure = () => {
      if (mq.matches) {
        width = document.documentElement.clientWidth;
        distance = steps * innerHeight * 0.85;
        box.style.setProperty("--vw", `${width}px`);
        box.style.height = `${distance + innerHeight - 64}px`;
        onScroll();
      } else {
        box.style.height = "";
        row.style.transform = "";
      }
    };
    const show = (i: number, behavior: ScrollBehavior) => {
      const top = box.getBoundingClientRect().top + scrollY - 64;
      scrollTo({ top: top + (Math.min(steps, Math.max(0, i)) / steps) * distance, behavior });
    };
    go.current = (i) => show(i, "smooth");
    // Keyboard users: bring the focused card into view.
    const onFocus = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      const i = cards.indexOf(target.closest("article") as HTMLElement);
      if (mq.matches && i >= 0 && target.matches(":focus-visible")) show(i, "instant");
    };

    measure();
    // The section grows after first paint, so re-apply any anchor in the address.
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    addEventListener("resize", measure);
    addEventListener("scroll", onScroll, { passive: true });
    row.addEventListener("focusin", onFocus);
    mq.addEventListener("change", measure);
    return () => {
      removeEventListener("resize", measure);
      removeEventListener("scroll", onScroll);
      row.removeEventListener("focusin", onFocus);
      mq.removeEventListener("change", measure);
    };
  }, []);

  return (
    <div ref={outer} className="rail">
      <div className="rail-pin">
        <div className="wrap rail-head">{head}</div>
        <div ref={track} className="rail-track">{children}</div>
        <div className="rail-controls wrap">
          <span className="meta tabular-nums">{String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>
          <span aria-hidden className="rail-bar"><span ref={bar} /></span>
          <button className="round" aria-label="Previous project" disabled={index === 0} onClick={() => go.current(index - 1)}><ArrowLeft size={16} /></button>
          <button className="round" aria-label="Next project" disabled={index >= count - 1} onClick={() => go.current(index + 1)}><ArrowRight size={16} /></button>
        </div>
      </div>
    </div>
  );
}
