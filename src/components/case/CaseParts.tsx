import Link from "next/link";
import { useId } from "react";
import { projects, type BuiltPart, type Project } from "@/content/projects";
import { BASE_PATH } from "@/content/site";
import s from "./case.module.css";

/** Top bar shared by every case study. */
export function CaseHeader({ project }: { project: Project }) {
  return (
    <header className={s.header}>
      {/* No prefetch: it would load the home page's code before this page's first paint (SOF-400). */}
      <Link href={`/?focus=${project.slug}`} className={s.back} prefetch={false}>
        ← Back to the island
      </Link>
      <span className={s.headerName}>{project.name}</span>
    </header>
  );
}

/** A titled block that screen readers can jump to by its title. */
function Block({ title, children }: { title: string; children: React.ReactNode }) {
  const id = useId();
  return (
    <section className={s.block} aria-labelledby={id}>
      <h2 id={id} className={s.blockTitle}>
        {title}
      </h2>
      {children}
    </section>
  );
}

/** One tool of a project that is several: its name, and the list that name labels. */
function Part({ part, points }: BuiltPart) {
  const id = useId();
  return (
    <div className={s.part}>
      <h3 id={id} className={s.partTitle}>
        {part}
      </h3>
      <ul className={s.built} aria-labelledby={id}>
        {points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </div>
  );
}

/** The facts: why, numbers, what was built, stack. Content-driven, so every theme shares it. */
export function CaseFacts({ project, builtTitle = "What I built" }: { project: Project; builtTitle?: string }) {
  const points = project.built.filter((b) => typeof b === "string");
  const parts = project.built.filter((b) => typeof b !== "string");
  return (
    <div className={s.facts}>
      {project.why && (
        <Block title="Why I built it">
          <p className={s.why}>
            {project.why.before}
            <a href={project.why.link.href} target="_blank" rel="noopener noreferrer">
              {project.why.link.label}
            </a>
            {project.why.after}
          </p>
        </Block>
      )}
      {project.numbers.length > 0 && (
        <Block title="By the numbers">
          <dl className={s.numbers}>
            {project.numbers.map((n) => (
              <div key={n.label} className={s.number}>
                <dt>{n.label}</dt>
                <dd>{n.value}</dd>
              </div>
            ))}
          </dl>
        </Block>
      )}
      <Block title={builtTitle}>
        {points.length > 0 && (
          <ul className={s.built}>
            {points.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        )}
        {parts.map((b) => (
          <Part key={b.part} {...b} />
        ))}
        {project.credit && <p className={s.credit}>{project.credit}</p>}
      </Block>
      {project.goal && (
        <Block title="The goal">
          <p className={s.goal}>
            <span className={s.goalTag}>Not built yet</span>
            {project.goal}
          </p>
        </Block>
      )}
      {project.stack.length > 0 && (
        <Block title="Stack">
          <ul className={s.tags}>
            {project.stack.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </Block>
      )}
      {project.shots && project.shots.length > 0 && (
        <Block title="Screens">
          <ul className={s.shots}>
            {project.shots.map((shot) => (
              <li key={shot.caption}>
                <figure className={s.shot}>
                  {shot.image ? (
                    // A plain <img> (static export): it doesn't get the base path added automatically.
                    <img className={s.shotImage} src={`${BASE_PATH}${shot.image}`} alt={shot.caption} loading="lazy" />
                  ) : (
                    <div className={s.shotSlot}>
                      <span className={s.shotBar} aria-hidden="true">
                        <i />
                        <i />
                        <i />
                      </span>
                      <span className={s.shotSoon}>Screenshot coming soon</span>
                    </div>
                  )}
                  <figcaption className={s.shotCaption}>{shot.caption}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </Block>
      )}
      {project.privateRepo && (
        <p className={s.private}>Private repository. I&apos;m happy to walk through the code in an interview.</p>
      )}
      {project.link && (
        <a className={s.external} href={project.link.href} target="_blank" rel="noopener noreferrer">
          {project.link.label}
        </a>
      )}
    </div>
  );
}

function ProjectLink({ label, to }: { label: string; to: Project }) {
  return (
    <nav className={s.next} aria-label={label}>
      <span>{label}</span>
      <Link href={`/work/${to.slug}`} className={s.nextLink} style={{ color: to.theme.accent }}>
        {to.name}
      </Link>
    </nav>
  );
}

/** The ways on: the next and previous featured projects, wrapping round at either end. */
export function NextProject({ project }: { project: Project }) {
  const i = projects.findIndex((p) => p.id === project.id);
  const next = projects[(i + 1) % projects.length];
  const previous = projects[(i - 1 + projects.length) % projects.length];
  return (
    <div className={s.ways}>
      <ProjectLink label="Next project" to={next} />
      <ProjectLink label="Previous project" to={previous} />
    </div>
  );
}
