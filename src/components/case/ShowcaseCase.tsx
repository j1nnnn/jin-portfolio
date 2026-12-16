import { ContactSection } from "@/components/ContactSection";
import { HomeDrawing, HumanInTechDrawings } from "@/components/helm/Drawings";
import type { Project } from "@/content/projects";
import { CaseFacts, CaseHeader, NextProject } from "./CaseParts";
import { PatentShader, ShowcaseModel } from "./ShowcaseHero";
import c from "./case.module.css";
import s from "./ShowcaseCase.module.css";

/**
 * Every case study but Pro-Link AI and the AI Build Factory (ADR 0002). Each opens on its own building
 * from the island, enlarged and turning, in that project's colours. The patent sits on a
 * liquid-metal shader, a Rune-inspired effect.
 */
export function ShowcaseCase({ project }: { project: Project }) {
  // Server-rendered: only the 3D islands ship JavaScript, and they wait for the first move (ADR 0002).
  return (
    <>
      <CaseHeader project={project} />
      <main>
        <section className={s.hero}>
          {project.id === "patent" && <PatentShader />}
          <div className={s.copy}>
            <p className={c.kicker}>{project.status}</p>
            <h1 className={c.title} style={project.name.length > 16 ? { fontSize: "clamp(36px, 4.6vw, 68px)" } : undefined}>
              {project.name}
            </h1>
            <p className={c.lede}>{project.blurb}</p>
          </div>
          {/* Newer than the island, so it has no building: its drawing stands in. */}
          {project.id === "home" ? <HomeDrawing /> : <ShowcaseModel id={project.id} ground={project.theme.panel} />}
        </section>
        {project.id === "hitagent" && <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 20px 64px" }}><HumanInTechDrawings /></div>}
        {project.id === "agent" && <AgentLoop />}
        {/* A co-invented patent and a team project: name Jin's share, never the whole work. */}
        <CaseFacts project={project} builtTitle={project.id === "patent" || project.id === "citibike" ? "My part" : "What I built"} />
        <ContactSection />
        <NextProject project={project} />
      </main>
    </>
  );
}

/** The loop cv.md describes: generate, validate, self-heal; measured by an evaluation framework and
 * shipped through confidence-gated rollouts. */
function AgentLoop() {
  return (
    <section className={s.loop} aria-label="How the agent works">
      <svg viewBox="0 0 640 360" className={s.loopSvg} role="img" aria-labelledby="agent-loop-title">
        <title id="agent-loop-title">
          The agent generates a test, validates it and self-heals it when it breaks; an evaluation framework measures it,
          and a confidence gate decides what ships.
        </title>
        <circle cx="200" cy="180" r="120" className={s.ring} />
        <circle cx="200" cy="180" r="120" className={s.ringRun} />
        {[
          { x: 200, y: 60, t: "Generate" },
          { x: 304, y: 240, t: "Validate" },
          { x: 96, y: 240, t: "Self-heal" },
        ].map((n) => (
          <g key={n.t}>
            <circle cx={n.x} cy={n.y} r="34" className={s.node} />
            <text x={n.x} y={n.y + 5} textAnchor="middle" className={s.nodeText}>
              {n.t}
            </text>
          </g>
        ))}
        <text x="200" y="176" textAnchor="middle" className={s.centerText}>
          Evaluation
        </text>
        <text x="200" y="196" textAnchor="middle" className={s.centerText}>
          framework
        </text>
        <path d="M 330 180 L 450 180" className={s.arrow} />
        <rect x="455" y="146" width="150" height="68" rx="14" className={s.gate} />
        <text x="530" y="176" textAnchor="middle" className={s.gateText}>
          Confidence
        </text>
        <text x="530" y="196" textAnchor="middle" className={s.gateText}>
          gated rollout
        </text>
      </svg>
    </section>
  );
}
