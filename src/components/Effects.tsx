"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

/** Smooth scrolling, scroll reveals, scroll-linked progress, pointer effects. */
export default function Effects() {
  const path = usePathname();
  const bar = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, lerp: 0.1, anchors: { offset: -64 } });
    return () => lenis.destroy();
  }, [path]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      }),
      { rootMargin: "0px 0px -6% 0px" },
    );
    const watch = () => document.querySelectorAll(".reveal:not(.in), .words:not(.in)").forEach((el) => io.observe(el));
    watch();
    const added = new MutationObserver(watch);
    added.observe(document.body, { childList: true, subtree: true });
    document.documentElement.dataset.ready = "1";
    return () => { io.disconnect(); added.disconnect(); };
  }, [path]);

  useEffect(() => {
    const tracked = [...document.querySelectorAll<HTMLElement>("[data-progress]")];
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      for (const el of tracked) {
        const r = el.getBoundingClientRect();
        // "read" elements finish while still on screen; others span their whole pass.
        const p = el.dataset.progress === "read"
          ? (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.25)
          : (innerHeight - r.top) / (innerHeight + r.height);
        el.style.setProperty("--p", String(Math.min(1, Math.max(0, p))));
      }
    };
    const onScroll = () => { frame ||= requestAnimationFrame(update); };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(frame); };
  }, [path]);

  useEffect(() => {
    if (!matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let magnet: HTMLElement | null = null;
    let tilt: HTMLElement | null = null;
    const release = () => {
      if (magnet) magnet.style.translate = "";
      if (tilt) tilt.style.transform = "";
      magnet = tilt = null;
    };
    const move = (e: PointerEvent) => {
      const target = e.target as Element;
      const el = ring.current;
      if (el) {
        el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
        el.classList.add("on");
        el.classList.toggle("big", !!target.closest?.("a,button,input,summary"));
        el.classList.toggle("view", !!target.closest?.(".work"));
      }
      const m = target.closest?.<HTMLElement>(".btn") ?? null;
      const t = target.closest?.<HTMLElement>(".work") ?? null;
      if (m !== magnet || t !== tilt) release();
      magnet = m; tilt = t;
      if (m) {
        const r = m.getBoundingClientRect();
        m.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.18}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`;
      }
      if (t) {
        const r = t.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        t.style.transform = `perspective(1100px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
      }
    };
    const leave = () => { ring.current?.classList.remove("on"); release(); };
    addEventListener("pointermove", move);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <>
      <div ref={bar} aria-hidden className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left scale-x-0 bg-petal" />
      <div ref={ring} aria-hidden className="cursor"><span>View</span></div>
    </>
  );
}
