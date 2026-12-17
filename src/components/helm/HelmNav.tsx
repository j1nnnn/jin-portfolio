"use client";

import { useEffect, useId, useRef, useState } from "react";
import { SECTIONS, type SectionId } from "@/content/sections";
import { site } from "@/content/site";
import s from "./helm.module.css";
import { setLook, useLook } from "./useLook";

/** The section crossing a line just above the middle of the screen, if any. */
function useSectionInView(): SectionId | undefined {
  const [seen, setSeen] = useState<SectionId>();
  useEffect(() => {
    const inView = new Set<string>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) inView.add(e.target.id);
          else inView.delete(e.target.id);
        }
        setSeen(SECTIONS.find(({ id }) => inView.has(id))?.id);
      },
      { rootMargin: "-45% 0px -55% 0px" },
    );
    for (const { id } of SECTIONS) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);
  return seen;
}

/** The home page's bar: his name, the sections (behind a Menu button on a phone), and light or dark. */
export function HelmNav() {
  const listId = useId();
  const menu = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const current = useSectionInView();
  const look = useLook();
  return (
    <nav
      className={s.nav}
      aria-label="Site"
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        setOpen(false);
        menu.current?.focus();
      }}
    >
      <a href="#top" className={s.brand} onClick={() => setOpen(false)}>{site.name}</a>
      <button ref={menu} type="button" className={s.menu} aria-expanded={open} aria-controls={listId} onClick={() => setOpen((o) => !o)}>
        Menu
      </button>
      <ul id={listId} className={s.links} data-open={open ? "" : undefined}>
        {SECTIONS.map(({ id, label }) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={id === current ? "location" : undefined} onClick={() => setOpen(false)}>{label}</a>
          </li>
        ))}
      </ul>
      <button type="button" className={s.look} onClick={() => setLook(look === "paper" ? "ink" : "paper")} aria-label={look === "paper" ? "Switch to dark mode" : "Switch to light mode"}>
        <svg viewBox="0 0 24 24" aria-hidden="true">{look === "paper" ? <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" /> : <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19" />}</svg>
        <span>{look === "paper" ? "Dark" : "Light"}</span>
      </button>
    </nav>
  );
}
