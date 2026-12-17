// The home page's solid sections, rendered on the server: the work, the parts list, services, about.
import Link from "next/link";
import { contact } from "@/content/site";
import { about, otherProjects, otherProjectsHeading, proofLabel, services, servicesHeading, skillGroups, skills, skillsHeading } from "@/content/personal";
import { byId, type Project, type ProjectId } from "@/content/projects";
import { FactoryDrawings, HumanInTechDrawings, ProLinkDrawings } from "./Drawings";
import { ProjectPlate, ServicePlate } from "./plates";
import s from "./helm.module.css";

function Lead({ project, children }: { project: Project; children: React.ReactNode }) {
  return (
    <article className={s.lead}>
      <header className={s.leadHead}>
        <div>
          <h3>{project.name}</h3>
          <p>{project.blurb}</p>
          <Link href={`/work/${project.slug}`} prefetch={false}>Read the case study</Link>
        </div>
        <dl>{project.numbers.slice(0, 3).map((n) => <div key={n.label}><dt>{n.label}</dt><dd>{n.value}</dd></div>)}</dl>
      </header>
      {children}
    </article>
  );
}

const REST: ProjectId[] = ["jepa", "home", "sweep", "fantasy", "citibike"];

export function WorkSection() {
  return (
    <section id="work" className={s.section} aria-label="Work">
      <h2>The work, drawn up</h2>
      <Lead project={byId("factory")}><FactoryDrawings /></Lead>
      <Lead project={byId("prolink")}><ProLinkDrawings /></Lead>
      <Lead project={byId("hitagent")}><HumanInTechDrawings /></Lead>
      <ul className={s.plates} aria-label="More projects">
        {REST.map(byId).map((p) => (
          <li key={p.id}>
            <Link href={`/work/${p.slug}`} prefetch={false}>
              <ProjectPlate id={p.id} className={s.plate} />
              <h3>{p.name}</h3>
              <p>{p.blurb}</p>
            </Link>
          </li>
        ))}
      </ul>
      <h3 id="projects" className={s.othersTitle}>{otherProjectsHeading}</h3>
      <ul className={s.others} aria-labelledby="projects">
        {otherProjects.map((p) => <li key={p.id}><b>{p.liveUrl ? <a href={p.liveUrl}>{p.name}</a> : p.name}</b><span>{p.tag}</span><p>{p.blurb}</p></li>)}
      </ul>
    </section>
  );
}

/** A drawing's parts list: every skill, and the work that proves it. */
export function PartsList() {
  return (
    <section id="skills" className={s.section} aria-label="Skills">
      <h2>{skillsHeading}</h2>
      <div className={s.bom}>
        {skillGroups.map((g) => (
          <section key={g} aria-label={g}>
            <h3>{g}</h3>
            <dl>{skills.filter((k) => k.group === g).map((k) => <div key={k.name}><dt>{k.name}</dt><dd>{k.proofs.map(proofLabel).filter(Boolean).join(", ")}</dd></div>)}</dl>
          </section>
        ))}
      </div>
    </section>
  );
}

/** What Jin can be hired for. Each one points at work he has already done. */
export function ServicesPlate() {
  return (
    <section id="services" className={s.section} aria-label="Services">
      <h2>{servicesHeading}</h2>
      <ul className={s.services}>
        {services.map((v) => (
          <li key={v.id}>
            <ServicePlate id={v.id} className={s.servicePlate} />
            <h3>{v.name}</h3>
            <p>{v.text}</p>
            <Link href={v.proof.href} prefetch={false}>{v.proof.label}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function AboutPlate() {
  return (
    <section id="about" className={s.section} aria-label="About">
      <div className={s.about}>
        <div>
          <h2>{about.heading}</h2>
          {about.intro.map((p) => <p key={p}>{p}</p>)}
          {/* The site is for people with something to build, so the résumé is one link here, not a button up front. */}
          <p><a href={contact.resumePath} download="Jinwoo_Lim_Resume.pdf">Download résumé</a></p>
        </div>
        <div className={s.block}>
          <dl>{about.numbers.map((n) => <div key={n.label}><dt>{n.label}</dt><dd>{n.value}</dd></div>)}</dl>
          <ul aria-label="Beyond the code">{about.beyondTheCode.map((b) => <li key={b}>{b}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}
