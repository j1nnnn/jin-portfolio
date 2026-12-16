"use client";

// PROTOTYPE (branch helm-blueprint). The question: what should Jin's home page look like if the Builder's
// Helm is its theme? One machine behind the page: it assembles, opens, turns into software, and is rebuilt
// role by role. Ink is dark mode and the default; paper is light mode (Jin, 2026-12-16).

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ContactActions } from "@/components/ContactActions";
import { site } from "@/content/site";
import type { ExperienceEntry } from "@/content/personal";
import { createMachine, DETAILS, NODES, STACK, type Look, type Machine, type PartId, type Pose } from "./machine";
import s from "./helm.module.css";

const PARTS: { id: PartId; name: string; note: string; text: string; credit?: string }[] = [
  { id: "wheel", name: "Builder's Helm", note: "where I steer", text: "My personal AI system. It shows me software in 3D, teaches me anything I point it at, and plans my day." },
  { id: "map", name: "The map", note: "software I can see", text: "I say “map this project” and its software appears in 3D: screens, services, data stores and outside APIs." },
  { id: "crew", name: "The crew", note: "12 Claude Code agents", text: "The AI Build Factory. One agent leads. The others plan, build test-first, review and open pull requests.", credit: "Adapted from another engineer's setup on OpenRig, an open-source framework." },
  { id: "vault", name: "The wall", note: "isolation", text: "The crew works sealed off: no keys, no route to my home network, no merge rights." },
  { id: "gate", name: "The gate", note: "my approval", text: "Nothing gets through on its own. I approve every merge." },
  { id: "keel", name: "The keel", note: "Home Repo", text: "What everything rests on. One private repo holds my rules, my guards and 18 skills, for every project I connect and both of my computers.", credit: "The idea follows Matt Pocock's Home Repo pattern." },
];

/** What each role adds, oldest first: the machine gets built the way the career did. */
const REVS: { id: string; rev: string; adds: PartId[]; part: string }[] = [
  { id: "wf-intern", rev: "A", adds: ["stand"], part: "the base" },
  { id: "wf-analyst", rev: "B", adds: ["gate", "vault"], part: "the gate and the wall" },
  { id: "wf-engineer", rev: "C", adds: ["crew", "map"], part: "the engine and the map" },
  { id: "prolink", rev: "D", adds: ["wheel", "keel"], part: "the wheel and the keel" },
];

const NAV = [["work", "Work"], ["experience", "Experience"], ["skills", "Skills"], ["about", "About"], ["services", "Services"], ["contact", "Contact"]] as const;
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ALL: PartId[] = [...STACK, "stand"];

/** 0 at the region's top, 1 when its end reaches the bottom of the screen. */
const through = (el: HTMLElement | null, vh: number) => {
  if (!el) return 0;
  const r = el.getBoundingClientRect();
  return clamp(-r.top / Math.max(1, r.height - vh));
};

export function HelmHome({ roles, work, skills, about, services }: { roles: ExperienceEntry[]; work: ReactNode; skills: ReactNode; about: ReactNode; services: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const machine = useRef<Machine | null>(null);
  const open = useRef<HTMLElement>(null);
  const web = useRef<HTMLElement>(null);
  const build = useRef<HTMLElement>(null);
  const end = useRef<HTMLElement>(null);
  const partTags = useRef<Record<string, HTMLDivElement | null>>({});
  const detailTags = useRef<(HTMLDivElement | null)[]>([]);
  const detailLines = useRef<(SVGLineElement | null)[]>([]);
  const nodeTags = useRef<Record<string, HTMLSpanElement | null>>({});
  const [look, setLook] = useState<Look | null>(null); // null until the page says which one it opened in
  const [step, setStep] = useState(-1);
  const [role, setRole] = useState(0);

  useEffect(() => {
    setLook(document.documentElement.dataset.look === "paper" ? "paper" : "ink");
  }, []);
  useEffect(() => {
    if (!look) return;
    document.documentElement.dataset.look = look;
    machine.current?.look(look);
  }, [look]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let m: Machine;
    try {
      m = createMachine(el);
    } catch {
      return; // no WebGL: the words still stand on their own
    }
    machine.current = m;
    m.look((document.documentElement.dataset.look as Look) ?? "ink");
    const fit = () => m.resize(window.innerWidth, window.innerHeight);
    fit();
    window.addEventListener("resize", fit);
    const onMove = (e: PointerEvent) => m.steer((e.clientX / window.innerWidth) * 2 - 1);
    window.addEventListener("pointermove", onMove, { passive: true });

    const calm = document.documentElement.classList.contains("motion-reduced");
    const t0 = performance.now();
    let last = t0, raf = 0, spin = 0, lastStep = -2, lastRole = -1;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000), t = (now - t0) / 1000;
      last = now;
      const { h: vh, viewW: W, viewH: H, phone } = m.size();
      const rOpen = open.current!.getBoundingClientRect(), rWeb = web.current!.getBoundingClientRect(), rBuild = build.current!.getBoundingClientRect(), rEnd = end.current!.getBoundingClientRect();
      const first = rWeb.bottom > 0, middle = !first && rBuild.top < vh && rBuild.bottom > 0, final = !first && !middle && rEnd.top < vh;
      const shown = first || middle || final;
      el.style.visibility = shown ? "visible" : "hidden";

      const hero = phone
        ? { x: 0, y: H * 0.235, scale: W / 6.6 }
        : { x: W * 0.23, y: H * 0.05, scale: Math.min(0.94, (W * 0.5) / 5.8) };
      const pose: Pose = { ...hero, open: 0, web: 0, spin: 0, focus: null, near: phone ? { x: 0, y: H * 0.19, scale: W / 5.4 } : { x: W * 0.19, y: -H * 0.01, scale: Math.min(1.16, W / 9.6) }, built: Object.fromEntries(ALL.map((p) => [p, 1])) as Record<PartId, number> };
      let now1 = -1;
      let webShown = 0, tagShown = 0;

      if (first) {
        // Loose pieces fly in and lock together, back to front.
        ALL.forEach((p) => {
          const order = p === "stand" ? 0 : STACK.indexOf(p) + 0.6;
          pose.built[p] = calm ? 1 : ease(clamp((t - 0.15 - order * 0.22) / 1.7));
        });
        const p = through(open.current, vh), q = through(web.current, vh);
        const entering = clamp(1 - rOpen.top / vh); // the hero is still leaving
        const o = ease(clamp(entering * 0.55 + p * 4.2));
        const stack = phone ? { x: -W * 0.16, y: H * 0.17, scale: W / 8.6 } : { x: W * 0.07, y: -H * 0.015, scale: Math.min(0.74, W / 14) };
        pose.open = o;
        pose.x = mix(hero.x, stack.x, o); pose.y = mix(hero.y, stack.y, o); pose.scale = mix(hero.scale, stack.scale, o);
        now1 = p <= 0.1 ? -1 : Math.min(PARTS.length - 1, Math.floor(((p - 0.1) / 0.9) * PARTS.length));
        const webIn = rWeb.top < vh ? clamp((1 - rWeb.top / vh) * 0.35 + q * 1.5) : 0;
        pose.web = webIn;
        if (now1 >= 0 && webIn === 0) {
          pose.focus = PARTS[now1].id;
          if (pose.focus === "wheel") pose.near.scale *= 0.8; // its handles reach further out
        }
        tagShown = (now1 >= 0 ? 0 : 1) * clamp((o - 0.8) * 5) * (1 - clamp(webIn * 8));
        webShown = clamp((webIn - 0.75) * 4);
      } else if (middle) {
        const r = through(build.current, vh) * REVS.length;
        pose.x = phone ? 0 : -W * 0.22; pose.y = phone ? H * 0.25 : -H * 0.005; pose.scale = phone ? W / 7.2 : Math.min(0.78, (W * 0.42) / 5.8);
        const lead = clamp(1 - rBuild.top / vh);
        REVS.forEach((rev, i) => rev.adds.forEach((p) => { pose.built[p] = ease(clamp((i === 0 ? lead * 1.3 - 0.3 : r - i + 0.55) * 1.5)); }));
        const at = Math.min(REVS.length - 1, Math.max(0, Math.round(r - 0.5)));
        if (at !== lastRole) { lastRole = at; setRole(at); }
      } else if (final) {
        pose.x = phone ? 0 : W * 0.23; pose.y = phone ? H * 0.24 : H * 0.04;
        spin += dt * 0.15;
        pose.spin = spin;
      }
      if (now1 !== lastStep) { lastStep = now1; setStep(now1); }
      if (shown) m.frame(pose, t, dt);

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
        tag.style.opacity = line.style.opacity = String(k);
        if (k <= 0) return;
        const a = m.detailAt(d);
        const half = tag.offsetWidth / 2 + 8, tx = Math.min(window.innerWidth - half, Math.max(half, a.tx)), ty = Math.max(a.ty, 66 + tag.offsetHeight);
        tag.style.transform = `translate(${tx}px, ${ty}px) translate(-50%, ${d.tag[1] > 0 ? "-100%" : "0"})`;
        line.setAttribute("x1", String(a.x)); line.setAttribute("y1", String(a.y));
        line.setAttribute("x2", String(tx)); line.setAttribute("y2", String(ty));
      });
      for (const n of NODES) {
        const tag = nodeTags.current[n.id];
        if (!tag) continue;
        tag.style.opacity = String(first ? webShown : 0);
        if (webShown > 0) { const a = m.nodeAt(n.id); tag.style.transform = `translate(${a.x}px, ${a.y}px) translate(-50%, ${phone ? 12 : 26}px)`; }
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", fit);
      window.removeEventListener("pointermove", onMove);
      m.dispose();
      machine.current = null;
    };
  }, []);

  const switchLook = () => {
    const next = look === "paper" ? "ink" : "paper";
    setLook(next);
    try { localStorage.setItem("look", next); } catch { /* private window: it lasts for this visit */ }
  };

  const goTo = useCallback((el: HTMLElement | null, k: number) => {
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (el.offsetHeight - window.innerHeight) * k, behavior: "smooth" });
  }, []);

  const byId = (id: string) => roles.find((r) => r.id === id)!;

  return (
    <div className={s.root} data-themed="">
      <canvas ref={canvas} className={s.canvas} aria-hidden="true" />
      <div className={s.tags} aria-hidden="true">
        {PARTS.map((p, i) => (
          <div key={p.id} ref={(el) => { partTags.current[p.id] = el; }} className={s.partTag} data-on={step === i ? "" : undefined} data-quiet={step >= 0 && step !== i ? "" : undefined}>
            <i /><b>{p.name}</b><span>{p.note}</span>
          </div>
        ))}
        <svg className={s.leaders}>{DETAILS.map((d, i) => <line key={d.part + d.name} ref={(el) => { detailLines.current[i] = el; }} markerStart="url(#spot)" />)}<defs><marker id="spot" markerWidth="7" markerHeight="7" refX="3.5" refY="3.5"><circle cx="3.5" cy="3.5" r="3" /></marker></defs></svg>
        {DETAILS.map((d, i) => (
          <div key={d.part + d.name} ref={(el) => { detailTags.current[i] = el; }} className={s.detail}><b>{d.name}</b><span>{d.note}</span></div>
        ))}
        {NODES.map((n) => (
          <span key={n.id} ref={(el) => { nodeTags.current[n.id] = el; }} className={s.nodeTag} data-big={n.big ? "" : undefined} data-minor={n.minor ? "" : undefined}>{n.label}</span>
        ))}
      </div>

      <nav className={s.nav} aria-label="Site">
        <a href="#top" className={s.brand}>{site.name}</a>
        <div className={s.links}>{NAV.map(([id, label]) => <a key={id} href={`#${id}`} data-phone={id === "work" || id === "contact" ? "" : undefined}>{label}</a>)}</div>
        <button type="button" className={s.look} onClick={switchLook} aria-label={look === "paper" ? "Switch to dark mode" : "Switch to light mode"}>
          <svg viewBox="0 0 24 24" aria-hidden="true">{look === "paper" ? <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" /> : <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19" />}</svg>
          {look === "paper" ? "Dark" : "Light"}
        </button>
      </nav>

      <main>
        <section id="top" className={s.hero}>
          <div className={s.heroText}>
            <h1>{site.name}</h1>
            <p className={s.identity}>{site.identity}</p>
            <p className={s.lede}>{site.description}</p>
            <ContactActions />
          </div>
          <p className={s.cue} aria-hidden="true">Scroll to take it apart</p>
        </section>

        <section ref={open} className={s.open} aria-label="How I build">
          <div className={s.stage}>
            <div className={s.say} data-on={step === -1 ? "" : undefined}>
              <h2>Step inside how I build</h2>
              <p>Two systems drive my projects. Builder&apos;s Helm is where I see, learn and plan. The AI Build Factory is the crew that builds.</p>
            </div>
            {PARTS.map((p, i) => (
              <div key={p.id} className={s.say} data-on={step === i ? "" : undefined}>
                <h2>{p.name}</h2>
                <p>{p.text}</p>
                {p.credit && <p className={s.small}>{p.credit}</p>}
              </div>
            ))}
            <div className={s.ticks} aria-hidden="true">{PARTS.map((p, i) => <button key={p.id} type="button" tabIndex={-1} data-on={step === i ? "" : undefined} onClick={() => goTo(open.current, 0.1 + (0.9 * (i + 0.5)) / PARTS.length)} />)}</div>
          </div>
        </section>

        <section ref={web} className={s.web} aria-label="The software inside">
          <div className={s.stage}>
            <div className={s.say} data-on="">
              <h2>Every part is software</h2>
              <p>The same pieces, wired together: tools, agents, checks. I hand over the ticket, and I have the last word.</p>
            </div>
          </div>
        </section>

        <div className={s.solid}>{work}</div>

        <section id="experience" ref={build} className={s.build} aria-labelledby="exp-title">
          <div className={s.revs}>
            <h2 id="exp-title">Built role by role</h2>
            <ol>
              {REVS.map((r, i) => {
                const e = byId(r.id);
                return (
                  <li key={r.id}>
                    <button type="button" aria-current={role === i ? "step" : undefined} onClick={() => goTo(build.current, (i + 0.5) / REVS.length)}>
                      <b>{r.rev}</b><span>{e.dates}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
          <div className={s.roles}>
            {REVS.map((r) => {
              const e = byId(r.id);
              return (
                <div key={r.id} className={s.roleWrap}>
                  <article className={s.role}>
                    <header><b>Rev {r.rev}</b><span>adds {r.part}</span><span>{e.dates}</span></header>
                    <h3>{e.org}</h3>
                    <p className={s.roleTitle}>{e.title}</p>
                    <p className={s.scope}>{e.scope}</p>
                    <ul>{e.points.map((p) => <li key={p}>{p}</li>)}</ul>
                    {e.link && <a href={e.link.href}>{e.link.label}</a>}
                  </article>
                </div>
              );
            })}
          </div>
        </section>

        <div className={s.solid}>{skills}{about}{services}</div>

        <section id="contact" ref={end} className={s.hero}>
          <div className={s.heroText}>
            <h2 className={s.endTitle}>Contact</h2>
            <p className={s.lede}>{site.subline}.</p>
            <ContactActions />
          </div>
        </section>
      </main>
    </div>
  );
}
