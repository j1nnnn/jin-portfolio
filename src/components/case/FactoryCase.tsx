import { ContactSection } from "@/components/ContactSection";
import type { Project } from "@/content/projects";
import { CaseFacts, CaseHeader, NextProject } from "./CaseParts";
import { FactoryGraph, FactoryRun } from "./FactoryLive";
import c from "./case.module.css";
import s from "./FactoryCase.module.css";

/** Software Factory (ADR 0002): direction C's control room. */
export function FactoryCase({ project }: { project: Project }) {
  return (
    <>
      <CaseHeader project={project} />
      <FactoryGraph />
      <main>
        <section className={s.hero}>
          <div className={s.intro}>
            <p className={c.kicker}>{project.status}</p>
            <h1 className={`${c.title} ${s.title}`}>{project.name}</h1>
            <p className={c.lede}>{project.blurb}</p>
          </div>
          <FactoryRun />
        </section>
        <div className={s.factsWrap}>
          <CaseFacts project={project} />
          <ContactSection />
          <NextProject project={project} />
        </div>
      </main>
    </>
  );
}
