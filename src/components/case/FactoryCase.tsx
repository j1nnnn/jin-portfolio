import Link from "next/link";
import { ContactSection } from "@/components/ContactSection";
import { CaseNav } from "@/components/helm/CaseNav";
import { CrewStage } from "@/components/helm/CrewStage";
import { FactoryDrawings } from "@/components/helm/Drawings";
import h from "@/components/helm/helm.module.css";
import type { Project } from "@/content/projects";
import { CaseFacts, NextProject } from "./CaseParts";
import { FactoryRun } from "./FactoryLive";
import s from "./FactoryCase.module.css";

/** AI Build Factory: the first project page in the blueprint look. Its part of the machine opens the page. */
export function FactoryCase({ project }: { project: Project }) {
  return (
    <div className={`${h.root} ${s.root}`} data-themed="">
      <CaseNav />
      <main>
        <CrewStage
          credit={project.credit}
          title={
            <>
              <Link href="/#work" prefetch={false} className={s.back}>← Back home</Link>
              <h1>{project.name}</h1>
              <p className={h.identity}>{project.status}</p>
              <p className={h.lede}>{project.blurb}</p>
            </>
          }
        />
        <div className={h.solid}>
          <section className={h.section} aria-label="Follow one ticket">
            <h2>Follow one ticket</h2>
            <div className={s.drawings}><FactoryDrawings /></div>
          </section>
          <section className={`${h.section} ${s.first}`} aria-label="Where it started">
            <div className={s.intro}>
              <h2>Where it started</h2>
              <p className={h.lede}>Software Factory, the first version, is a Python program that takes a ticket to a draft pull request.</p>
            </div>
            <FactoryRun />
          </section>
          <div className={s.rest}>
            <CaseFacts project={project} />
            <ContactSection />
            <NextProject project={project} plain />
          </div>
        </div>
      </main>
    </div>
  );
}
