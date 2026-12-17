"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ContactActions } from "@/components/ContactActions";
import { site } from "@/content/site";
import type { ExperienceEntry, ExperienceId } from "@/content/personal";
import { useFirstInteraction } from "@/lib/useFirstInteraction";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { HelmNav, type NavStyle } from "./HelmNav";
import { HelmWheel } from "./HelmWheel";
import s from "./helm.module.css";
import type { Regions } from "./LiveMachine";
import { partAt, PARTS, progressOfPart, REVS, roleAt, through } from "./parts";

// three.js loads with it, so it waits for the visitor's first move behind a still of itself (ADR 0006).
const LiveMachine = dynamic(() => import("./LiveMachine"), { ssr: false });

/**
 * The home page: one machine behind it, the Builder's Helm. Scrolling takes it apart, turns it into the
 * software it stands for, and builds it again role by role. The words are HTML in reading order; the
 * machine only illustrates them.
 */
export function HelmHome({ roles, work, skills, about, services }: { roles: ExperienceEntry[]; work: ReactNode; skills: ReactNode; about: ReactNode; services: ReactNode }) {
  const open = useRef<HTMLElement>(null);
  const web = useRef<HTMLElement>(null);
  const build = useRef<HTMLElement>(null);
  const end = useRef<HTMLElement>(null);
  const [regions] = useState<Regions>({ open, web, build, end }); // one object for good: a new one would rebuild the 3D
  const awake = useFirstInteraction();
  const reduced = useReducedMotion();
  const [live, setLive] = useState(false);
  const [step, setStep] = useState(-1);
  const [role, setRole] = useState(0);
  // PROTOTYPE: two looks for the navigation, to pick one. ?nav=helm or ?nav=compass.
  const [nav, setNav] = useState<NavStyle>("helm");
  useEffect(() => { if (new URLSearchParams(window.location.search).get("nav") === "compass") setNav("compass"); }, []);

  useEffect(() => {
    const read = () => {
      // The pinned stage is as tall as the machine's canvas, so the words and the 3D turn together.
      const vh = open.current?.firstElementChild?.clientHeight || window.innerHeight;
      setStep(partAt(through(open.current, vh)));
      setRole(roleAt(through(build.current, vh)));
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, []);

  const goTo = (el: HTMLElement | null, progress: number) => {
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (el.offsetHeight - window.innerHeight) * progress, behavior: reduced ? "auto" : "smooth" });
  };

  const byId = (id: ExperienceId) => roles.find((r) => r.id === id)!;

  return (
    <div className={s.root} data-themed="" data-nav={nav}>
      {awake && <LiveMachine regions={regions} step={step} reduced={reduced} onReady={() => setLive(true)} />}
      <HelmNav nav={nav} />
      <div className={s.tryOut} role="group" aria-label="Try a navigation">
        {(["helm", "compass"] as const).map((n, i) => <button key={n} type="button" aria-pressed={nav === n} onClick={() => setNav(n)}>{"AB"[i]}</button>)}
      </div>

      <main>
        <section id="top" className={s.hero}>
          <div className={s.heroText}>
            <h1>{site.name}</h1>
            <p className={s.identity}>{site.identity}</p>
            <p className={s.lede}>{site.description}</p>
            <ContactActions />
          </div>
          <div className={s.still} data-gone={live ? "" : undefined} aria-hidden="true" />
          <HelmWheel />
          <p className={s.cue} aria-hidden="true">Turn the wheel, or scroll</p>
        </section>

        <section id="how" ref={regions.open} className={s.open} aria-label="How I build">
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
            <div className={s.ticks} aria-hidden="true">{PARTS.map((p, i) => <button key={p.id} type="button" tabIndex={-1} data-on={step === i ? "" : undefined} onClick={() => goTo(regions.open.current, progressOfPart(i))} />)}</div>
          </div>
        </section>

        <section ref={regions.web} className={s.web} aria-label="The software inside">
          <div className={s.stage}>
            <div className={s.say} data-on="">
              <h2>Every part is software</h2>
              <p>The same pieces, wired together: tools, agents, checks. I hand over the ticket, and I have the last word.</p>
            </div>
          </div>
        </section>

        <div className={s.solid}>{work}</div>

        <section id="experience" ref={regions.build} className={s.build} aria-label="Experience">
          <div className={s.revs}>
            <h2>Built role by role</h2>
            <ol aria-label="Roles">
              {REVS.map((r, i) => {
                const e = byId(r.id);
                return (
                  <li key={r.id}>
                    <button type="button" aria-current={role === i ? "step" : undefined} onClick={() => goTo(regions.build.current, (i + 0.5) / REVS.length)}>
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

        <section id="contact" ref={regions.end} className={s.hero} aria-label="Contact">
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
