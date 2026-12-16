import { preload } from "react-dom";
import { ContactSection } from "@/components/ContactSection";
import type { Project } from "@/content/projects";
import { BASE_PATH } from "@/content/site";
import { FactoryDrawings } from "@/components/helm/Drawings";
import { CaseFacts, CaseHeader, NextProject } from "./CaseParts";
import { FactoryGraph, FactoryRun } from "./FactoryLive";
import c from "./case.module.css";
import s from "./FactoryCase.module.css";

// Direction C's own fonts: a serif title and a mono console, cut to what this page draws (public/fonts/README.md).
// They load and preload on this page only. The console is its largest paint, so it must not wait for a font
// found late in the CSS (SOF-400); next/font would preload them on every case study, which share this route.
// The fallbacks are the size-adjusted ones next/font generated, so a slow font doesn't shift the layout.
const MONO = `${BASE_PATH}/fonts/jetbrains-mono-latin-400.woff2`;
const SERIF = `${BASE_PATH}/fonts/instrument-serif-ascii-400.woff2`;
const FONTS = `
@font-face{font-family:jetbrains;src:url(${MONO}) format("woff2");font-display:swap;font-weight:400}
@font-face{font-family:"jetbrains Fallback";src:local(Arial);ascent-override:77.57%;descent-override:22.82%;line-gap-override:0%;size-adjust:131.49%}
@font-face{font-family:instrument;src:url(${SERIF}) format("woff2");font-display:swap;font-weight:400}
@font-face{font-family:"instrument Fallback";src:local(Arial);ascent-override:128.92%;descent-override:40.37%;line-gap-override:0%;size-adjust:76.79%}
:root{--font-jetbrains:"jetbrains","jetbrains Fallback";--font-instrument:"instrument","instrument Fallback"}`;

/** AI Build Factory (ADR 0002): direction C's control room, replaying its first version, Software Factory. */
export function FactoryCase({ project }: { project: Project }) {
  preload(MONO, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  preload(SERIF, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return (
    <>
      <style>{FONTS}</style>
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
          <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 20px 64px" }}>
            <FactoryDrawings />
          </div>
          <CaseFacts project={project} />
          <ContactSection />
          <NextProject project={project} />
        </div>
      </main>
    </>
  );
}
