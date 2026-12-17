"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { SECTIONS } from "@/content/sections";
import { site } from "@/content/site";
import s from "./helm.module.css";
import { setLook, useLook } from "./useLook";

/** A blueprint project page's bar: his name, the home page's sections (behind a Menu button on a phone), and light or dark. */
export function CaseNav() {
  const listId = useId();
  const menu = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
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
      {/* No prefetch: it would load the home page's code before this page's first paint. */}
      <Link href="/" prefetch={false} className={s.brand}>{site.name}</Link>
      <button ref={menu} type="button" className={s.menu} aria-expanded={open} aria-controls={listId} onClick={() => setOpen((o) => !o)}>
        Menu
      </button>
      <ul id={listId} className={s.links} data-open={open ? "" : undefined}>
        {SECTIONS.map(({ id, label }) => (
          <li key={id}>
            <Link href={`/#${id}`} prefetch={false}>{label}</Link>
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
