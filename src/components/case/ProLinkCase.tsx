import { ContactSection } from "@/components/ContactSection";
import type { Project } from "@/content/projects";
import { ProLinkDrawings } from "@/components/helm/Drawings";
import { CaseFacts, CaseHeader, NextProject } from "./CaseParts";
import { SwingTrack } from "./ProLinkSwing";
import c from "./case.module.css";

/** Pro-Link AI (ADR 0002): direction A's scroll-driven swing is the spine of the page. */
export function ProLinkCase({ project }: { project: Project }) {
  return (
    <>
      <CaseHeader project={project} />
      <main>
        <SwingTrack name={project.name} status={project.status} blurb={project.blurb} />
        <div className={c.drawings}>
          <ProLinkDrawings />
        </div>
        <CaseFacts project={project} builtTitle="How it ships" />
        <ContactSection />
        <NextProject project={project} />
      </main>
    </>
  );
}
