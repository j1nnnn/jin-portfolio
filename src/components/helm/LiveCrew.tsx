"use client";

import { useEffect, useRef, type RefObject } from "react";
import { CREW, WALL_NOTES } from "./crew";
import { createCrew, type CrewMachine } from "./crewMachine";
import s from "./helm.module.css";
import { clamp, through } from "./parts";
import { useLook } from "./useLook";

const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const TEAMS = CREW.filter((c) => c.agents);
// Round the engine agents run anticlockwise, so a team's names are given from its last cylinder: left to right at the top.
const TAGS = TEAMS.flatMap((c, team) => c.agents!.map((a, k) => ({ ...a, team, k, n: c.agents!.length, agent: c.first! + c.agents!.length - 1 - k })));
const LABELS = [...TAGS.map(({ name, note }) => ({ name, note })), ...WALL_NOTES.map((name) => ({ name, note: "" }))];

/** The crew behind the AI Build Factory's page, and the labels that follow it. The words live in CrewStage. */
export default function LiveCrew({ region, step, reduced, onReady }: { region: RefObject<HTMLElement | null>; step: number; reduced: boolean; onReady: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const machine = useRef<CrewMachine | null>(null);
  const tags = useRef<(HTMLDivElement | null)[]>([]);
  const lines = useRef<(SVGLineElement | null)[]>([]);
  const look = useLook();
  const now = useRef(step);
  const ready = useRef(onReady);
  useEffect(() => {
    now.current = step;
  }, [step]);

  useEffect(() => {
    const el = canvas.current!;
    let m: CrewMachine;
    try {
      m = createCrew(el);
    } catch {
      return; // no WebGL: the still stays
    }
    machine.current = m;
    const fit = () => m.resize(el.clientWidth, el.clientHeight);
    fit();
    window.addEventListener("resize", fit);
    const t0 = performance.now();
    let last = t0, raf = 0, drawn = false;

    /** Puts label i at (tx, ty) with a line to the spot it names. */
    const label = (i: number, at: { x: number; y: number }, tx: number, ty: number, k: number, w: number) => {
      const tag = tags.current[i], line = lines.current[i];
      if (!tag || !line) return;
      if (k <= 0) {
        tag.style.opacity = line.style.opacity = "0";
        return;
      }
      const half = tag.offsetWidth / 2 + 8, x = Math.min(w - half, Math.max(half, tx));
      tag.style.opacity = line.style.opacity = String(k);
      tag.style.transform = `translate(${x}px, ${ty}px) translate(-50%, ${ty < at.y ? "-100%" : "0"})`;
      line.setAttribute("x1", String(at.x)); line.setAttribute("y1", String(at.y));
      line.setAttribute("x2", String(x)); line.setAttribute("y2", String(ty));
    };

    const tick = (time: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (time - last) / 1000), t = reduced ? 0 : (time - t0) / 1000;
      last = time;
      if (!region.current) return;
      const r = region.current.getBoundingClientRect(), { w, h, viewW: W, viewH: H, phone } = m.size();
      const shown = r.bottom > 0, step = now.current;
      el.style.visibility = shown ? "visible" : "hidden";
      const entering = clamp(1 - r.top / h), o = ease(clamp(entering * 0.7 + through(region.current, h) * 6));
      // The hero's place and size are also the still's, in helm.module.css (.crewStill): change both.
      const hero = phone ? { x: 0, y: H * 0.17, scale: W / 5.2 } : { x: W * 0.22, y: 0, scale: Math.min(1.22, W * 0.112) };
      const open = phone ? { x: 0, y: H * 0.11, scale: W / 6.1 } : { x: W * 0.17, y: -H * 0.07, scale: Math.min(0.98, W * 0.09) };
      if (shown) m.frame({ x: mix(hero.x, open.x, o), y: mix(hero.y, open.y, o), scale: mix(hero.scale, open.scale, o), open: o, step, entrance: reduced ? 0 : 1 - clamp(entering * 4) }, t, dt);
      if (shown && !drawn) {
        drawn = true;
        ready.current();
      }
      const cx = w / 2 + (open.x / W) * w, cy = h / 2 - (open.y / H) * h;
      TAGS.forEach((a, i) => {
        const at = m.agentAt(a.agent);
        const tx = cx + (a.k - (a.n - 1) / 2) * (phone ? 122 : 212);
        label(i, at, tx, phone ? 112 : Math.max(128, h * 0.17), shown && step === a.team ? clamp((at.out - 0.6) * 3) : 0, w);
      });
      WALL_NOTES.forEach((_, j) => {
        const at = m.wallAt(j), right = at.x > cx, up = at.y < cy;
        label(TAGS.length + j, at, cx + (right ? 1 : -1) * (phone ? 96 : w * 0.2), up ? (phone ? 112 : h * 0.16) : phone ? h * 0.62 : h * 0.9, shown && step === TEAMS.length ? clamp((at.out - 0.8) * 6) : 0, w);
      });
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", fit);
      m.dispose();
      machine.current = null;
    };
  }, [region, reduced]);

  useEffect(() => machine.current?.look(look), [look, reduced]);

  return (
    <>
      <canvas ref={canvas} className={s.canvas} aria-hidden="true" />
      <div className={s.tags} aria-hidden="true">
        <svg className={s.leaders}>
          <defs><marker id="spot" markerWidth="7" markerHeight="7" refX="3.5" refY="3.5"><circle cx="3.5" cy="3.5" r="3" /></marker></defs>
          {LABELS.map((a, i) => <line key={a.name} ref={(el) => { lines.current[i] = el; }} markerStart="url(#spot)" />)}
        </svg>
        {LABELS.map((a, i) => (
          <div key={a.name} ref={(el) => { tags.current[i] = el; }} className={s.detail}><b>{a.name}</b>{a.note && <span>{a.note}</span>}</div>
        ))}
      </div>
    </>
  );
}
