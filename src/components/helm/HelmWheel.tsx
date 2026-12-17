"use client";

import { useEffect, useRef, useState, type MouseEvent, type PointerEvent as Press } from "react";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { aim, HEADINGS, KING, sailTo, shortWay, takesTheHelm } from "./course";
import s from "./helm.module.css";

const R = 43.5; // how far out the names sit, in percent of the machine's box

/**
 * The first page's big wheel, as something to take hold of: the places on this site stand round it, and the
 * orange handle points at one. Point at a name and the wheel turns to it; turn the wheel and let go to sail there.
 */
export function HelmWheel() {
  const reduced = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const from = useRef<{ a: number; turn: number; turned: number } | null>(null);
  const [at, setAt] = useState(0);
  const [turning, setTurning] = useState(false);

  useEffect(() => {
    aim.stop = HEADINGS[0].stop;
    return () => { aim.stop = aim.turn = null; };
  }, []);

  const point = (i: number) => { setAt(i); aim.stop = HEADINGS[i].stop; };
  const angle = (e: Press) => {
    const r = box.current!.getBoundingClientRect();
    return (Math.atan2(r.top + r.height / 2 - e.clientY, e.clientX - r.left - r.width / 2) * 180) / Math.PI;
  };
  const press = (e: Press<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    from.current = { a: angle(e), turn: HEADINGS[at].deg - KING, turned: 0 };
    aim.turn = from.current.turn;
    setTurning(true);
  };
  const turn = (e: Press) => {
    const f = from.current;
    if (!f) return;
    const a = angle(e);
    f.turn += shortWay(f.a, a);
    f.turned += Math.abs(shortWay(f.a, a));
    f.turn = Math.min(HEADINGS[0].deg + 14, Math.max(HEADINGS[HEADINGS.length - 1].deg - 14, f.turn + KING)) - KING;
    f.a = a;
    aim.turn = f.turn;
    let near = 0;
    HEADINGS.forEach((h, i) => { if (Math.abs(h.deg - KING - f.turn) < Math.abs(HEADINGS[near].deg - KING - f.turn)) near = i; });
    if (near !== at) point(near);
  };
  const letGo = (go: boolean) => {
    if (!from.current) return;
    const turned = from.current.turned > 4; // a tap only looks at the wheel
    from.current = null;
    aim.turn = null;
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
    <div ref={box} className={s.take} data-turning={turning ? "" : undefined}>
      <div className={s.takeHold} onPointerDown={press} onPointerMove={turn} onPointerUp={() => letGo(true)} onPointerCancel={() => letGo(false)} />
      <ul aria-label="Steer to">
        {HEADINGS.map((h, i) => {
          const a = (h.deg * Math.PI) / 180, x = Math.cos(a), y = Math.sin(a);
          return (
            <li key={h.id} data-on={i === at ? "" : undefined} data-side={x < -0.3 ? "left" : x > 0.3 ? "right" : "mid"} style={{ left: `${(50 + x * R).toFixed(2)}%`, top: `${(50 - y * R).toFixed(2)}%` }}>
              <a href={`#${h.id}`} onPointerEnter={() => !from.current && point(i)} onFocus={() => point(i)} onClick={(e) => follow(e, i)}>{h.label}</a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
