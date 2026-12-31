"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

const items = [["about", "About"], ["sustainability", "ESG"], ["work", "Work"], ["experience", "Experience"], ["research", "Research"], ["skills", "Skills"], ["contact", "Contact"]];

export default function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => setOpen(false), [path]);

  useEffect(() => {
    if (path !== "/") { setActive(path.startsWith("/work") ? "work" : ""); return; }
    const onScroll = () => {
      let current = "";
      for (const [id] of items) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < innerHeight * 0.4) current = id;
      }
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) current = "contact";
      setActive(current);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [path]);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, []);

  return (
    <header className="on-dark sticky top-0 z-40 bg-night text-ink">
      <nav className="wrap flex h-16 items-center justify-between" aria-label="Main">
        <Link href="/" className="font-display text-lg">Aditi Raj</Link>
        <button className="grid size-11 place-items-center lg:hidden" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
        <ul id="menu" className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-16 flex-col border-b border-ink/10 bg-night px-5 pb-4 lg:static lg:flex lg:flex-row lg:gap-7 lg:border-0 lg:bg-transparent lg:p-0`}>
          {items.map(([id, label]) => (
            <li key={id}>
              <Link href={`/#${id}`} onClick={() => setOpen(false)} aria-current={active === id ? "true" : undefined}
                className={`flex items-center gap-2 py-3 text-sm transition-colors hover:opacity-100 lg:py-1 ${active === id ? "font-semibold" : "opacity-85"}`}>
                <span aria-hidden className={`size-1.5 rounded-full bg-white transition-transform ${active === id ? "scale-100" : "scale-0"}`} />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
