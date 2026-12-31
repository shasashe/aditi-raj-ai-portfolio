"use client";
import { useEffect, useRef } from "react";

type Job = { org: string; role: string; place: string; period: string; points: string[]; tags: string[] };
const tones = ["tone-white", "tone-berry on-dark", "tone-blush", "tone-night on-dark"];

/**
 * Experience as a deck: each card slides up over the one before, which recedes behind it.
 * Stacking is only switched on when every card fits the screen; otherwise it is a plain list.
 */
export default function Deck({ jobs }: { jobs: Job[] }) {
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const ol = list.current!;
    const cards = [...ol.querySelectorAll<HTMLElement>(":scope > li")];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;

    const update = () => {
      frame = 0;
      const on = ol.classList.contains("stacking");
      const arrived = cards.map((card, i) => {
        const top = card.getBoundingClientRect().top;
        if (top < innerHeight * 0.75) card.classList.add("live");
        if (!on || i === 0) return 1;
        const stick = parseFloat(getComputedStyle(card).top);
        return Math.min(1, Math.max(0, 1 - (top - stick) / (innerHeight * 0.6)));
      });
      cards.forEach((card, i) => {
        const face = card.firstElementChild as HTMLElement;
        // How many later cards are now lying on top of this one.
        const depth = on ? arrived.slice(i + 1).reduce((sum, a) => sum + a, 0) : 0;
        const tilt = on ? (1 - arrived[i]) * 9 : 0;
        face.style.transform = on ? `perspective(1400px) rotateX(${tilt}deg) scale(${1 - depth * 0.05 - (1 - arrived[i]) * 0.04})` : "";
        face.style.setProperty("--dim", String(Math.min(0.6, depth * 0.24)));
      });
    };
    const onScroll = () => { frame ||= requestAnimationFrame(update); };
    const measure = () => {
      ol.classList.add("stacking");
      const lastTop = parseFloat(getComputedStyle(cards[cards.length - 1]).top);
      const fits = cards.every((c) => c.offsetHeight + lastTop + 8 <= innerHeight);
      ol.classList.toggle("stacking", fits);
      update();
    };

    ol.classList.add("animate");
    measure();
    document.fonts.ready.then(measure);
    addEventListener("resize", measure);
    addEventListener("scroll", onScroll, { passive: true });
    return () => { removeEventListener("resize", measure); removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, []);

  return (
    <ol ref={list} className="deck">
      {jobs.map((e, i) => (
        <li key={e.org} style={{ "--i": i } as React.CSSProperties}>
          <div className={`face ${tones[i % tones.length]}`}>
            <div className="deck-side">
              <span aria-hidden className="deck-num display">{String(i + 1).padStart(2, "0")}</span>
              <p className="meta">{e.period}<br />{e.place}</p>
            </div>
            <div className="min-w-0">
              <h3 className="display text-[clamp(1.35rem,2.6vw,2.25rem)]">{e.org}</h3>
              <p className="deck-role mt-2 font-medium">{e.role}</p>
              <ul className="deck-points mt-4">{e.points.map((x, k) => <li key={x} style={{ transitionDelay: `${0.15 + k * 0.09}s` }}>{x}</li>)}</ul>
              <ul className="deck-tags mt-5" aria-label="Areas">{e.tags.map((t, k) => <li key={t} style={{ transitionDelay: `${0.45 + k * 0.06}s` }}>{t}</li>)}</ul>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
