"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { BASE_PATH } from "@/content/site";
import { useFirstInteraction } from "@/lib/useFirstInteraction";
import { useReducedMotion } from "@/lib/useReducedMotion";
import s from "./FactoryCase.module.css";

const NetworkGraph = dynamic(() => import("./three/NetworkGraph"), { ssr: false });

// The AI Build Factory case study's client islands; the text around them is server-rendered (ADR 0002).

/** The graph behind the page. It is three.js: it loads on the visitor's first move, behind a still of it. */
export function FactoryGraph() {
  const awake = useFirstInteraction();
  const reduced = useReducedMotion();
  const [live, setLive] = useState(false);
  return (
    <div className={s.graph} aria-hidden="true">
      <picture className={live ? `${s.still} ${s.gone}` : s.still}>
        <source media="(max-aspect-ratio: 1/1)" srcSet={`${BASE_PATH}/case/factory-graph-phone.webp`} />
        <img src={`${BASE_PATH}/case/factory-graph-desktop.webp`} alt="" />
      </picture>
      {awake && <NetworkGraph reduced={reduced} onReady={() => setLive(true)} />}
    </div>
  );
}

// The console replays the first version, Software Factory, not the 12-agent team, and says so.
// Each line belongs to a pipeline stage. The lines restate cv.md's description of the first version; they are illustrative, not captured output, and the console's label says so.
const RUN: { stage: number; text: string }[] = [
  { stage: 0, text: "$ factory run --next" },
  { stage: 0, text: "› pulled the next ticket from Linear" },
  { stage: 1, text: "› triage: schema-constrained LLM judges" },
  { stage: 1, text: "› verdict: ready for an agent" },
  { stage: 2, text: "› isolated git worktree created" },
  { stage: 2, text: "› tool allowlist applied" },
  { stage: 2, text: "› turn and dollar budget caps set" },
  { stage: 3, text: "› headless Claude Code worker running" },
  { stage: 4, text: "› verify on a clean checkout: passed" },
  { stage: 5, text: "› secret scan (fail-closed): clean" },
  { stage: 6, text: "› draft PR opened for review" },
  { stage: 6, text: "› cost and latency logged to the SQLite ledger" },
];
const STAGES = ["Ticket", "Triage", "Sandbox", "Worker", "Verify", "Secret scan", "Draft PR"];
const LINE_MS = 650;
const PAUSE_LINES = 5; // how long the finished run stays up before the replay starts again

/**
 * The console replaying one ticket's run, and the pipeline rail that follows it. It opens on the finished
 * run and starts replaying on the visitor's first move, so nothing re-renders while the page loads (SOF-400).
 */
export function FactoryRun() {
  const reduced = useReducedMotion();
  const awake = useFirstInteraction();
  const [shown, setShown] = useState(RUN.length);

  useEffect(() => {
    if (reduced || !awake) return;
    setShown(0);
    const id = setInterval(() => setShown((n) => (n >= RUN.length + PAUSE_LINES ? 0 : n + 1)), LINE_MS);
    return () => {
      clearInterval(id);
      setShown(RUN.length);
    };
  }, [reduced, awake]);

  const visible = RUN.slice(0, Math.min(shown, RUN.length));
  const stage = visible.length ? visible[visible.length - 1].stage : -1;

  return (
    <>
      <figure className={s.console} aria-label="Replay of one ticket's run through the first version, Software Factory (illustrative)">
        <div className={s.bar} aria-hidden="true">
          <span />
          <span />
          <span />
          <em>first version · Software Factory</em>
        </div>
        <pre className={s.body}>
          {visible.map((l) => l.text).join("\n")}
          <span className={s.cursor} aria-hidden="true" />
        </pre>
      </figure>
      <div className={s.pipeline}>
        <p id="pipeline-label" className={s.railLabel}>
          The first version&apos;s pipeline
        </p>
        <ol className={s.rail} aria-labelledby="pipeline-label">
        {STAGES.map((name, i) => (
          <li
            key={name}
            aria-current={i === stage ? "step" : undefined}
            className={i < stage ? s.stageDone : i === stage ? s.stageOn : s.stage}
          >
            <span className={s.dot} aria-hidden="true" />
            {name}
          </li>
        ))}
        </ol>
      </div>
    </>
  );
}
