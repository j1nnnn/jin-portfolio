"use client";

import { useEffect, useRef, type RefObject } from "react";
import s from "./helm.module.css";
import { createMachine, type Machine, type Pose } from "./machine";
import { clamp, DETAILS, NODES, partAt, PARTS, REVS, STACK, through, type PartId } from "./parts";
import { aim, HEADINGS, KING } from "./course";
import { useLook } from "./useLook";

const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ALL: PartId[] = [...STACK, "stand"];

/** How the machine acts out each place while the wheel points at it: turned, its layers parted, its pieces loose. */
const ACTS: Record<string, { yaw?: number; pitch?: number; parted?: number; loose?: number }> = {
  how: { yaw: -0.32, parted: 1 }, // it opens
  work: { yaw: -0.5 }, // seen from the side: everything that's in it
  experience: {}, // it's built again, role by role (below)
  skills: { loose: 0.15 }, // every nut and bolt
  about: { yaw: 0.5, pitch: -0.12 }, // face to face
  services: { pitch: 0.55 }, // from above, as on a plan
  contact: { yaw: 0.25, pitch: 0.08 },
};

/** The page's regions the machine plays to: taken apart, turned into the web, built role by role, whole again. */
export type Regions = Record<"open" | "web" | "build" | "end", RefObject<HTMLElement | null>>;

/**
 * The 3D machine behind the page, and the labels that follow it. Loaded on the visitor's first move, in
 * place of its still (ADR 0006). The words live in HelmHome: without WebGL this draws nothing, and the
 * page still reads.
 */
export default function LiveMachine({ regions, step, reduced, onReady }: { regions: Regions; step: number; reduced: boolean; onReady: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const machine = useRef<Machine | null>(null);
  const partTags = useRef<Record<string, HTMLDivElement | null>>({});
  const detailTags = useRef<(HTMLDivElement | null)[]>([]);
  const detailLines = useRef<(SVGLineElement | null)[]>([]);
  const nodeTags = useRef<Record<string, HTMLSpanElement | null>>({});
  const look = useLook();
  const ready = useRef(onReady);

  useEffect(() => {
    const el = canvas.current!;
    let m: Machine;
    try {
      m = createMachine(el);
    } catch {
      return; // no WebGL: the still stays
    }
    machine.current = m;
    aim.railAt = m.railAt; // the canvas fills the screen, so its pixels are the screen's
    // The canvas's own box, not the window's: a phone's address bar changes the window as it scrolls.
    const fit = () => m.resize(el.clientWidth, el.clientHeight);
    fit();
    window.addEventListener("resize", fit);
    const onMove = (e: PointerEvent) => m.steer((e.clientX / window.innerWidth) * 2 - 1);
    if (!reduced) window.addEventListener("pointermove", onMove, { passive: true });

    const t0 = performance.now();
    let last = t0, raf = 0, spin = 0, drawn = false, helm: number | null = null, pull = 0;
    let acting = "", since = 0; // the place being acted out, and for how long
    const view = { yaw: 0, pitch: 0, parted: 0 };
    const held = Object.fromEntries(ALL.map((p) => [p, 1])) as Record<PartId, number>; // how much of each part is in place
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000), t = reduced ? 0 : (now - t0) / 1000;
      last = now;
      const { open, web, build, end } = regions;
      if (!open.current || !web.current || !build.current || !end.current) return;
      const { w, h: vh, viewW: W, viewH: H, phone } = m.size();
      const rOpen = open.current.getBoundingClientRect(), rWeb = web.current.getBoundingClientRect(), rBuild = build.current.getBoundingClientRect(), rEnd = end.current.getBoundingClientRect();
      const first = rWeb.bottom > 0, middle = !first && rBuild.top < vh && rBuild.bottom > 0, final = !first && !middle && rEnd.top < vh;
      const shown = first || middle || final;
      el.style.visibility = shown ? "visible" : "hidden";

      // The hero's place and size are also the still's, in helm.module.css (.still): change both.
      const hero = phone
        ? { x: 0, y: H * 0.255, scale: W / 7.4 }
        : { x: W * 0.22, y: H * 0.05, scale: Math.min(0.78, W * 0.0715) };
      const pose: Pose = { ...hero, open: 0, web: 0, spin: 0, helm: null, ring: { built: 0, lit: -1 }, view, focus: null, near: phone ? { x: 0, y: H * 0.19, scale: W / 5.4 } : { x: W * 0.19, y: -H * 0.01, scale: Math.min(1.16, W / 9.6) }, built: Object.fromEntries(ALL.map((p) => [p, 1])) as Record<PartId, number> };
      let webShown = 0, tagShown = 0;

      if (first) {
        const p = through(open.current, vh), q = through(web.current, vh);
        const entering = clamp(1 - rOpen.top / vh); // the hero is still leaving
        // It takes over from the still whole, shakes itself loose and locks back together, part by part.
        const hello = reduced ? 0 : 1 - clamp(entering * 4);
        ALL.forEach((part) => {
          const order = part === "stand" ? 0 : STACK.indexOf(part) + 0.6;
          pose.built[part] = 1 - 0.62 * hello * Math.sin(Math.PI * ease(clamp((t - order * 0.13) / 2.2)));
        });
        // While the visitor points the wheel at a place, the machine acts it out. It's whole again before it opens.
        const pointed = HEADINGS.findIndex((x) => x.stop === aim.stop), id = aim.held && !reduced && entering < 0.02 ? HEADINGS[pointed]?.id ?? "" : "";
        if (id !== acting) { acting = id; since = t; }
        const act = ACTS[id] ?? {}, soft = 1 - Math.exp(-6 * dt);
        view.yaw += ((act.yaw ?? 0) - view.yaw) * soft;
        view.pitch += ((act.pitch ?? 0) - view.pitch) * soft;
        view.parted += ((act.parted ?? 0) - view.parted) * soft;
        ALL.forEach((part) => {
          const rev = REVS.findIndex((r) => r.adds.includes(part));
          const to = id === "experience" ? (t - since > 0.35 + rev * 0.5 ? 1 : 0) : 1 - (part === "stand" ? 0 : act.loose ?? 0);
          held[part] += (to - held[part]) * (1 - Math.exp(-7 * dt));
          pose.built[part] *= held[part];
        });
        pose.ring = { built: 1 - ease(clamp(entering * 2.2)), lit: pointed };
        aim.place?.(m.namesAt(), 1 - clamp(entering * 5));
        const o = ease(clamp(entering * 0.55 + p * 4.2));
        const stack = phone ? { x: -W * 0.16, y: H * 0.17, scale: W / 8.6 } : { x: W * 0.07, y: -H * 0.015, scale: Math.min(0.74, W / 14) };
        pose.open = o;
        pose.x = mix(hero.x, stack.x, o); pose.y = mix(hero.y, stack.y, o); pose.scale = mix(hero.scale, stack.scale, o);
        // On the first page the wheel points where the visitor does, with a little weight behind it.
        const heading = HEADINGS.find((x) => x.stop === aim.stop);
        const turned = aim.turn ?? (heading ? heading.deg - KING + Math.sin(t * 0.5) * 1.6 : 0);
        const to = (turned * Math.PI) / 180;
        helm ??= to; // it takes over from the still, which points there already
        pull += (to - helm) * (aim.turn === null ? 46 : 260) * dt;
        pull *= Math.exp(-(aim.turn === null ? 8 : 26) * dt);
        helm = reduced ? to : helm + pull * dt;
        pose.helm = helm * (1 - o);
        const out = partAt(p);
        const webIn = rWeb.top < vh ? clamp((1 - rWeb.top / vh) * 0.35 + q * 1.5) : 0;
        pose.web = webIn;
        if (out >= 0 && webIn === 0) {
          pose.focus = PARTS[out].id;
          if (pose.focus === "wheel") pose.near.scale *= 0.8; // its handles reach further out
        }
        tagShown = (out >= 0 ? 0 : 1) * clamp((o - 0.8) * 5) * (1 - clamp(webIn * 8));
        webShown = clamp((webIn - 0.75) * 4);
      } else if (middle) {
        view.yaw = view.pitch = view.parted = 0;
        const r = through(build.current, vh) * REVS.length;
        pose.x = phone ? 0 : -W * 0.22; pose.y = phone ? H * 0.25 : -H * 0.005; pose.scale = phone ? W / 7.2 : Math.min(0.78, (W * 0.42) / 5.8);
        const lead = clamp(1 - rBuild.top / vh);
        REVS.forEach((rev, i) => rev.adds.forEach((p) => { pose.built[p] = ease(clamp((i === 0 ? lead * 1.3 - 0.3 : r - i + 0.55) * 1.5)); }));
      } else if (final) {
        pose.x = phone ? 0 : W * 0.23; pose.y = phone ? H * 0.24 : H * 0.04;
        if (!reduced) spin += dt * 0.15;
        pose.spin = spin;
      }
      if (shown) m.frame(pose, t, dt);
      if (shown && !drawn) { drawn = true; ready.current(); }

      for (const { id } of PARTS) {
        const tag = partTags.current[id];
        if (!tag) continue;
        tag.style.opacity = String(tagShown);
        if (tagShown > 0) { const a = m.partAt(id); tag.style.transform = `translate(${a.x}px, ${a.y}px)`; }
      }
      DETAILS.forEach((d, i) => {
        const tag = detailTags.current[i], line = detailLines.current[i];
        if (!tag || !line) return;
        const k = first && pose.focus === d.part ? clamp((m.nearness(d.part) - 0.7) * 4) : 0;
        if (k <= 0) {
          tag.style.opacity = line.style.opacity = "0";
          return;
        }
        // Sizes are read before anything is written, so the browser lays the page out once a frame.
        const a = m.detailAt(d);
        const half = tag.offsetWidth / 2 + 8, tx = Math.min(w - half, Math.max(half, a.tx)), ty = Math.max(a.ty, 66 + tag.offsetHeight);
        tag.style.opacity = line.style.opacity = String(k);
        tag.style.transform = `translate(${tx}px, ${ty}px) translate(-50%, ${d.tag[1] > 0 ? "-100%" : "0"})`;
        line.setAttribute("x1", String(a.x)); line.setAttribute("y1", String(a.y));
        line.setAttribute("x2", String(tx)); line.setAttribute("y2", String(ty));
      });
      for (const n of NODES) {
        const tag = nodeTags.current[n.id];
        if (!tag) continue;
        tag.style.opacity = String(webShown);
        if (webShown > 0) { const a = m.nodeAt(n.id); tag.style.transform = `translate(${a.x}px, ${a.y}px) translate(-50%, ${phone ? 12 : 26}px)`; }
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", fit);
      window.removeEventListener("pointermove", onMove);
      aim.railAt = null;
      m.dispose();
      machine.current = null;
    };
  }, [regions, reduced]);

  useEffect(() => machine.current?.look(look), [look, reduced]);

  return (
    <>
      <canvas ref={canvas} className={s.canvas} aria-hidden="true" />
      <div className={s.tags} aria-hidden="true">
        {PARTS.map((p, i) => (
          <div key={p.id} ref={(el) => { partTags.current[p.id] = el; }} className={s.partTag} data-on={step === i ? "" : undefined} data-quiet={step >= 0 && step !== i ? "" : undefined}>
            <i /><b>{p.name}</b><span>{p.note}</span>
          </div>
        ))}
        <svg className={s.leaders}>
          <defs><marker id="spot" markerWidth="7" markerHeight="7" refX="3.5" refY="3.5"><circle cx="3.5" cy="3.5" r="3" /></marker></defs>
          {DETAILS.map((d, i) => <line key={d.part + d.name} ref={(el) => { detailLines.current[i] = el; }} markerStart="url(#spot)" />)}
        </svg>
        {DETAILS.map((d, i) => (
          <div key={d.part + d.name} ref={(el) => { detailTags.current[i] = el; }} className={s.detail}><b>{d.name}</b><span>{d.note}</span></div>
        ))}
        {NODES.map((n) => (
          <span key={n.id} ref={(el) => { nodeTags.current[n.id] = el; }} className={s.nodeTag} data-big={n.big ? "" : undefined}>{n.label}</span>
        ))}
      </div>
    </>
  );
}
