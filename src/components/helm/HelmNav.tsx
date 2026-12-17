"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent as Press } from "react";
import { site } from "@/content/site";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { courseNow, dropAnchor, sailTo, shortWay, steerTo, STOPS, takesTheHelm } from "./course";
import s from "./helm.module.css";
import { setLook, useLook } from "./useLook";

const LAST = STOPS.length - 1;
const STEP = 360 / STOPS.length; // eight stops, eight handles

/** The wheel in the visitor's hands, drawn flat. Handle i stands for stop i. */
function Wheel({ current }: { current: number }) {
  return (
    <svg viewBox="-150 -150 300 300" aria-hidden="true">
      {STOPS.map((stop, i) => (
        <g key={stop.id} transform={`rotate(${i * STEP})`} data-on={i === current ? "" : undefined}>
          <path d="M -7 -30 L -5 -92 H 5 L 7 -30 Z" />
          <path className={s.grip} d="M -6 -112 C -12 -122 -11 -134 -6 -144 Q 0 -149 6 -144 C 11 -134 12 -122 6 -112 Z" />
        </g>
      ))}
      <path fillRule="evenodd" d="M 0 -114 A 114 114 0 1 1 0 114 A 114 114 0 1 1 0 -114 Z M 0 -90 A 90 90 0 1 0 0 90 A 90 90 0 1 0 0 -90 Z" />
      <circle r="102" fill="none" strokeDasharray="2 11.35" strokeWidth="5" opacity=".5" />
      <circle r="34" /><circle r="13" className={s.hub} />
    </svg>
  );
}

/**
 * The home page's navigation: a helm, half below the bottom of the screen. It turns as the page scrolls, and
 * turning it (or picking a name) sails the page there. Tapped, or reached by keyboard, it comes up with every stop.
 */
export function HelmNav() {
  const reduced = useReducedMotion();
  const look = useLook();
  const listId = useId();
  const bar = useRef<HTMLElement>(null);
  const dial = useRef<HTMLDivElement>(null);
  const wheel = useRef<HTMLButtonElement>(null);
  const held = useRef<{ x: number; y: number; a: number; course: number; moved: boolean } | null>(null);
  const [current, setCurrent] = useState(0);
  const [open, setOpen] = useState(false);

  // Before the next page is put at its top, or the sail's last frame would move it.
  useLayoutEffect(() => dropAnchor, []);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!dial.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("pointerdown", away);
    return () => window.removeEventListener("pointerdown", away);
  }, [open]);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const c = courseNow();
      bar.current?.style.setProperty("--course", c.toFixed(4));
      setCurrent(Math.round(c));
    };
    const ask = () => { raf ||= requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, []);

  const angle = (e: Press) => {
    const r = dial.current!.getBoundingClientRect();
    return (Math.atan2(e.clientX - (r.left + r.width / 2), r.top + r.height / 2 - e.clientY) * 180) / Math.PI;
  };
  const press = (e: Press) => { if (e.button === 0) held.current = { x: e.clientX, y: e.clientY, a: angle(e), course: courseNow(), moved: false }; };
  const turn = (e: Press) => {
    const h = held.current;
    if (!h) return;
    if (!h.moved) {
      if (Math.hypot(e.clientX - h.x, e.clientY - h.y) < 5) return;
      h.moved = true;
      dial.current!.setPointerCapture(e.pointerId);
    }
    const a = angle(e);
    h.course = Math.min(LAST, Math.max(0, h.course - shortWay(h.a, a) / STEP));
    h.a = a;
    steerTo(h.course);
  };
  const letGo = () => {
    if (held.current?.moved) sailTo(Math.round(held.current.course), reduced);
    // The click that ends a drag must not also follow the link under it.
    setTimeout(() => { held.current = null; });
  };
  const follow = (e: MouseEvent, i: number) => {
    if (!takesTheHelm(e)) return setOpen(false);
    e.preventDefault();
    if (held.current?.moved) return;
    setOpen(false);
    sailTo(i, reduced);
  };
  const keys = (e: KeyboardEvent) => {
    if (e.key === "Escape" && open) {
      wheel.current?.focus();
      return setOpen(false);
    }
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!by) return;
    e.preventDefault();
    // From the name in focus, so a second press during a sail goes one further.
    const names = [...dial.current!.querySelectorAll("a")], on = names.findIndex((a) => a === document.activeElement);
    const to = Math.min(LAST, Math.max(0, (on < 0 ? current : on) + by));
    sailTo(to, reduced);
    names[to].focus({ preventScroll: true });
  };

  return (
    <nav ref={bar} className={s.helmNav} data-start={current === 0 ? "" : undefined} aria-label="Site">
      <div className={s.topBar}>
        <a href="#top" className={s.brand} onClick={(e) => follow(e, 0)}>{site.name}</a>
        <button type="button" className={s.look} onClick={() => setLook(look === "paper" ? "ink" : "paper")} aria-label={look === "paper" ? "Switch to dark mode" : "Switch to light mode"}>
          <svg viewBox="0 0 24 24" aria-hidden="true">{look === "paper" ? <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" /> : <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19" />}</svg>
          <span>{look === "paper" ? "Dark" : "Light"}</span>
        </button>
      </div>
      <div
        ref={dial}
        className={s.dock}
        data-open={open ? "" : undefined}
        onPointerDown={press}
        onPointerMove={turn}
        onPointerUp={letGo}
        onPointerCancel={letGo}
        onKeyDown={keys}
        onDragStart={(e) => e.preventDefault()}
        onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      >
        <button ref={wheel} type="button" className={s.dockWheel} aria-expanded={open} aria-controls={listId} aria-label="Show every section" onClick={() => !held.current?.moved && setOpen((o) => !o)}><Wheel current={current} /></button>
        {/* Half the names are below the screen until the helm comes up, so keyboard focus on one brings it up. */}
        <ul id={listId} className={s.stops} onFocus={(e) => { if (e.target.matches(":focus-visible")) setOpen(true); }}>
          {STOPS.map(({ id, label }, i) => (
            <li key={id} style={{ "--i": i } as React.CSSProperties} data-far={Math.min(Math.abs(i - current), STOPS.length - Math.abs(i - current))}>
              <a href={`#${id}`} aria-current={i === current ? "location" : undefined} onClick={(e) => follow(e, i)}>{label}</a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
