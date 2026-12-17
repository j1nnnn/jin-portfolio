"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useFirstInteraction } from "@/lib/useFirstInteraction";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { CREW, crewAt, progressOfCrew } from "./crew";
import s from "./helm.module.css";
import { through } from "./parts";

const LiveCrew = dynamic(() => import("./LiveCrew"), { ssr: false });

/** The AI Build Factory opened up: its title beside the whole engine, then each team, the wall and the gate in turn. */
export function CrewStage({ title, credit }: { title: ReactNode; credit?: string }) {
  const region = useRef<HTMLElement>(null);
  const awake = useFirstInteraction();
  const reduced = useReducedMotion();
  const [live, setLive] = useState(false);
  const [step, setStep] = useState(-1);

  useEffect(() => {
    const read = () => setStep(crewAt(through(region.current, region.current?.firstElementChild?.clientHeight || window.innerHeight)));
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, []);

  const goTo = (i: number) => {
    const el = region.current!;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - window.innerHeight) * progressOfCrew(i), behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <>
      {awake && <LiveCrew region={region} step={step} reduced={reduced} onReady={() => setLive(true)} />}
      <section className={s.hero}>
        <div className={s.heroText}>{title}</div>
        <div className={s.crewStill} data-gone={live ? "" : undefined} aria-hidden="true" />
        <p className={s.cue} aria-hidden="true">Scroll to open it up</p>
      </section>
      <section ref={region} className={s.crewOpen} aria-label="The crew">
        <div className={s.stage}>
          <div className={s.say} data-on={step === -1 ? "" : undefined}>
            <h2>Twelve agents, six jobs</h2>
            <p>Every cylinder is one Claude Code agent. The orange one leads.</p>
            {credit && <p className={s.small}>{credit}</p>}
          </div>
          {CREW.map((c, i) => (
            <div key={c.id} className={s.say} data-on={step === i ? "" : undefined}>
              <h2>{c.name}</h2>
              {c.count && <p className={s.count}>{c.count}</p>}
              <p>{c.text}</p>
            </div>
          ))}
          <div className={s.ticks} aria-hidden="true">{CREW.map((c, i) => <button key={c.id} type="button" tabIndex={-1} data-on={step === i ? "" : undefined} onClick={() => goTo(i)} />)}</div>
        </div>
      </section>
    </>
  );
}
