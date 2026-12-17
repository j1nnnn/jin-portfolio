import { SiteNav } from "@/components/SiteNav";
import { bySlug } from "@/content/projects";
import { CaseIntro } from "./CaseIntro";
import { FactoryCase } from "./FactoryCase";
import { ProLinkCase } from "./ProLinkCase";
import { ShowcaseCase } from "./ShowcaseCase";
import s from "./case.module.css";

/**
 * A case study (ADR 0002): one project, in its own theme, opened by its particle intro. Rendered on the
 * server: its text ships no JavaScript, and only the intro, the bar and the live pieces are client islands.
 */
export function CaseStudy({ slug }: { slug: string }) {
  const project = bySlug(slug)!;
  if (project.id === "factory") return <FactoryCase project={project} />; // already in the blueprint look
  const t = project.theme;

  return (
    <div
      className={s.root}
      style={{ "--bg": t.bg, "--ink": t.ink, "--muted": t.muted, "--accent": t.accent, "--panel": t.panel } as React.CSSProperties}
    >
      <SiteNav />
      <CaseIntro key={slug} word={project.introWord} bg={t.bg} color={t.accent} />
      {project.id === "prolink" && <ProLinkCase project={project} />}
      {project.id !== "prolink" && <ShowcaseCase project={project} />}
    </div>
  );
}
