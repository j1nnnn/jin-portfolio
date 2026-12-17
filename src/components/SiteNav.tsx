"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { SECTIONS } from "@/content/sections";
import s from "./SiteNav.module.css";

/**
 * A case study's bar: a frosted pill at the top centre, linking to the home page's sections. On a phone it
 * folds into a Menu button. (The home page has its own bar, HelmNav.)
 */
export function SiteNav() {
  const listId = useId();
  const menu = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <nav
      className={s.bar}
      aria-label="Site"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          menu.current?.focus();
        }
      }}
    >
      <button
        ref={menu}
        type="button"
        className={s.menu}
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
      >
        Menu
      </button>
      <ul id={listId} className={s.links} data-open={open ? "" : undefined}>
        {SECTIONS.map(({ id, label }) => (
          <li key={id}>
            {/* No prefetch: it would load the home page's code before this page's first paint (SOF-400). */}
            <Link href={`/#${id}`} className={s.link} prefetch={false} onClick={() => setOpen(false)}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
