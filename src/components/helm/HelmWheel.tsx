"use client";

import { useEffect, useRef, useState, type MouseEvent, type PointerEvent as Press } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { aim, HEADINGS, KING, notch, sailTo, shortWay, takesTheHelm } from "./course";
import s from "./helm.module.css";

// Where the wheel's hub is in the machine's box, 0 to 1: the machine stands at an angle, so not in the middle.
const HUB = { x: 0.452, y: 0.511 };
const FIRST = HEADINGS[0].deg - KING, LAST = HEADINGS[HEADINGS.length - 1].deg - KING;

/** Where a name goes before the 3D is there to say: beside the ring at rest, as LiveMachine's `hero` pose shows it. */
const atRest = (deg: number) => {
  const a = (deg * Math.PI) / 180, x = Math.cos(a) * 2.98, y = Math.sin(a) * 2.98, z = 0.62;
  const [cy, sy, cx, sx] = [Math.cos(-0.5), Math.sin(-0.5), Math.cos(0.12), Math.sin(0.12)];
  const x1 = x * cy + z * sy, z1 = z * cy - x * sy, y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
  const near = 16 / (16 - z2 * 0.78);
  return { left: `${(50 + ((x1 * 0.78 + 2.6) * near - 2.6) / 0.0545).toFixed(2)}%`, top: `${(50 - ((y1 * 0.78 + 0.34) * near - 0.34) / 0.0545).toFixed(2)}%` };
};
const NAMES = HEADINGS.map((h) => atRest(h.deg));

/**
 * The first page's big wheel, as something to take hold of. A ring round it has a rail for each place on this site.
 * Point at a name and the wheel turns to it, its rail lights, and the machine acts it out; turn the wheel and let go
 * to sail there.
 */
export function HelmWheel() {
  const reduced = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const names = useRef<HTMLUListElement>(null);
  const from = useRef<{ a: number; turn: number; turned: number } | null>(null);
  const [at, setAt] = useState(0);
  const [turning, setTurning] = useState(false);
  const [onRail, setOnRail] = useState(false);

  useEffect(() => {
    aim.stop = HEADINGS[0].stop;
    // Measured once and on a resize, not every frame. The box is on the page and the spots are on the screen.
    const el = box.current!, li = [...names.current!.children] as HTMLElement[];
    let left = 0, top = 0, placed = false;
    const measure = () => { left = el.offsetLeft - el.offsetWidth / 2; top = el.offsetTop - el.offsetHeight / 2; };
    measure();
    window.addEventListener("resize", measure);
    aim.place = (spots, show) => {
      if (!placed) for (const { style } of li) style.left = style.top = "0";
      placed = true;
      el.style.setProperty("--show", String(show));
      if (show > 0) spots.forEach(({ x, y }, i) => { li[i].style.transform = `translate(${(x - left).toFixed(1)}px, ${(y + window.scrollY - top).toFixed(1)}px)`; });
    };
    return () => {
      window.removeEventListener("resize", measure);
      aim.stop = aim.turn = aim.place = null;
      aim.held = false;
    };
  }, []);

  const point = (i: number) => { setAt(i); aim.stop = HEADINGS[i].stop; aim.held = true; };
  const leave = () => {
    if (from.current) return;
    aim.held = false;
    setOnRail(false);
  };
  const angle = (e: Press) => {
    const r = box.current!.getBoundingClientRect();
    return (Math.atan2(r.top + r.height * HUB.y - e.clientY, e.clientX - r.left - r.width * HUB.x) * 180) / Math.PI;
  };
  /** The rail under a mouse, or -1. A finger covers it, so a touch only turns the wheel. */
  const railAt = (e: Press) => (e.pointerType === "mouse" ? aim.railAt?.(e.clientX, e.clientY) ?? -1 : -1);
  const press = (e: Press<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    from.current = { a: angle(e), turn: HEADINGS[at].deg - KING, turned: 0 };
    aim.turn = from.current.turn;
    aim.held = true;
    setTurning(true);
  };
  const turn = (e: Press) => {
    const f = from.current;
    if (!f) {
      const i = railAt(e);
      if (i < 0) return leave();
      setOnRail(true);
      return point(i);
    }
    const a = angle(e), by = shortWay(f.a, a);
    f.a = a;
    f.turned += Math.abs(by);
    f.turn = Math.min(FIRST + 14, Math.max(LAST - 14, f.turn + by));
    const felt = notch(f.turn);
    aim.turn = felt.turn;
    if (felt.i === at) return;
    point(felt.i);
    if ("vibrate" in navigator) navigator.vibrate(6); // on a phone, each notch is felt
  };
  const letGo = (e: Press, go: boolean) => {
    if (!from.current) return;
    const turned = from.current.turned > 4 || railAt(e) === at; // a tap only looks at the wheel, but a click on a rail goes there
    from.current = null;
    aim.turn = null;
    aim.held = false;
    setTurning(false);
    if (go && turned) sailTo(HEADINGS[at].stop, reduced);
  };
  const follow = (e: MouseEvent, i: number) => {
    point(i);
    if (!takesTheHelm(e)) return;
    e.preventDefault();
    sailTo(HEADINGS[i].stop, reduced);
  };

  return (
    <div ref={box} className={s.take} data-turning={turning ? "" : undefined} data-rail={onRail ? "" : undefined}>
      <div className={s.takeHold} onPointerDown={press} onPointerMove={turn} onPointerLeave={leave} onPointerUp={(e) => letGo(e, true)} onPointerCancel={(e) => letGo(e, false)} />
      <ul ref={names} aria-label="Steer to">
        {HEADINGS.map((h, i) => {
          const x = Math.cos((h.deg * Math.PI) / 180);
          return (
            <li key={h.id} data-on={i === at ? "" : undefined} data-side={x < -0.3 ? "left" : x > 0.3 ? "right" : "mid"} style={NAMES[i]}>
              <a href={`#${h.id}`} onPointerEnter={() => !from.current && point(i)} onPointerLeave={leave} onFocus={() => point(i)} onBlur={leave} onClick={(e) => follow(e, i)}>{h.label}</a>
            </li>
          );
        })}
      </ul>
      <p className={s.reading} aria-hidden="true"><b>{HEADINGS[at].label}</b><span>{HEADINGS[at].there}</span></p>
    </div>
  );
}
