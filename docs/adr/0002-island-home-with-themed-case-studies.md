# 2. The island is the home page; each case study has its own theme

Date: 2026-11-08
Status: accepted (Jin chose it from four prototypes; prototype kept on branch `prototype/portfolio-draft-1`); the home page is superseded by ADR 0006, the case studies stand

## Context

Four hero directions were prototyped: A, a scroll-driven motion-capture swing; B, particle type; C, a control-room console over a network graph; D, a clickable low-poly island. Jin chose D as the main UI and asked for A, B and C to be reused where they fit, because each suits one project.

## Decision

- **Home**: the island is the hero and the Featured work navigation. Each featured project is a building; selecting one opens its card, which links to its case study.
- **Particle intro**: every case study opens with B's particle title (the project's name, in its colours), skippable, and never shown under reduced motion.
- **Pro-Link AI** case study is built on A's scroll-driven swing; each swing phase carries one chapter about the system.
- **Software Factory** case study is built on C's console and network graph, with a pipeline rail showing each stage.
- **Other case studies** open on their own island building, enlarged, in their own colours; the patent page uses a liquid-metal shader.

## Consequences

- The 3D scene is navigation, so an HTML equivalent (links to every case study) is always on the page for keyboard, screen-reader, no-WebGL and reduced-motion visitors.
- Each case study has a theme (colours, type, signature visual) defined with its content.
- Heavy 3D is code-split per page; buildings are procedural low-poly geometry, not downloaded models.

## Update 2026-12-07: the live island waits for the visitor's first move

Jin chose this after a Lighthouse check (SOF-185) found the home page at 56 against a performance floor of 85. three.js, most of the page's JavaScript, ran on load and blocked a phone's main thread for about 600 ms; loading it after the page's `load` event didn't help, because Lighthouse counts every long task until the page goes quiet.

- The home page opens on the **island still**: a photo of the live island (`public/island/`, one for phones, one for wider screens), in the same place.
- The live island and the dive's world load on the visitor's first move on the page: pointer, touch, key, wheel or scroll (`useFirstInteraction`). Desktop visitors wake it as soon as they move the mouse. Arriving by "Back to the island" (`?focus=`) wakes it at once. The still fades out once the canvas is created.
- Result on the local check: home 56 → 80, blocking time ~640 ms → ~25 ms. The rest is the simulated slow-phone LCP, which charges Next.js's own ~440 KB runtime (react-dom and the App Router) at its uncompressed size; no change to the island can lower that.
- Retake the stills when the island changes (new building, new colours): photograph the live island with the text hidden at 390×844 (taken at 780×1688 for a sharp phone image) and 1440×900, saved as WebP.
- Case studies then still loaded their 3D on arrival (the particle intro); `/work/jepa` scored about 67.

## Update 2026-12-08: case studies load no 3D until the visitor's first move

The JEPA check after the home fix showed why `/work/jepa` stayed near 67: the particle intro was three.js, so every case study loaded it on arrival, and the building and the patent's liquid metal then ran on load too.

- The **particle intro** is drawn on a plain 2D canvas (`src/components/intro/particles.ts` holds the physics and the old camera's projection; `ParticleField` draws). Same numbers as the three.js version: 6000 points, assemble 1.3 s, hold 0.9 s, burst. It needs no WebGL, so it loads no three.js.
- The showcase case studies open on a **case still** (GLOSSARY): a photo of the project's building, and for the patent of its liquid metal, in `public/case/`. The live 3D loads on the visitor's first move, the same `useFirstInteraction` as the island, and the still fades once its canvas is created.
- Result on the local check: `/work/jepa` 67 → 79 (median of 3; 78–98), blocking time ~230–330 ms → ~50 ms. Observed LCP is 140 ms (the still paints at once, under the intro); the simulated LCP of ~5.5 s is the same framework-JS charge that holds the home page near 80.
- Retake the stills when a building or the patent's shader changes: the building at 780×1688 (the model box, intro skipped with Escape) and the shader with the text hidden at 780×1688 and 1440×900, saved as WebP.
- Pro-Link AI's swing figure (`SwingFigure`) and Software Factory's graph (`NetworkGraph`) wait the same way, behind a phone and a desktop still each (`public/case/prolink-figure-*`, `factory-graph-*`), taken at 780×1688 and 1440×900 with the text hidden and the box at full opacity. No case study loads three.js before the visitor's first move.

## Update 2026-12-08: case study text is server-rendered (SOF-400)

Lighthouse's simulated LCP charges every request started before the first paint, and the CPU time spent hydrating what they load. `CaseStudy` was a client component, so every case page shipped all nine projects' text and hydrated the whole page.

- `CaseStudy`, the three case layouts and `CaseParts` are server components. Their text ships as HTML with no JavaScript.
- The client islands are the bar (`SiteNav`), the particle intro (`CaseIntro`), and the live pieces: `ShowcaseModel` and `PatentShader` (`ShowcaseHero.tsx`), `SwingTrack` (`ProLinkSwing.tsx`), and `FactoryGraph` and `FactoryRun` (`FactoryLive.tsx`). Each island reads the motion setting itself and takes plain strings, never a `Project`, so `content/projects` stays on the server.
- Keep it that way: an import of `content/projects` (other than a type) in a `"use client"` file puts every project's text back into every case page.
- Result on the local check (median of 3, alternating with master): LCP 80–150 ms lower on `/work/jepa`, `/work/pro-link-ai` and `/work/software-factory`, but the scores barely move (79→79, 78→79, 77→77). The page still hydrates, and hydration starts the home-page prefetch and the favicon before the first paint. With those two gone, server rendering is worth about 1 point (`/work/jepa` 80→81).

## Update 2026-12-09: the intro's particles start once the page has loaded (SOF-400)

Software Factory stayed at 84 live after its fonts and console were cut. Live previews (`npm run deploy -- --preview <name>`) showed why: with the intro removed it scored 87, 87, 80, against 84, 83, 85 as deployed. The intro's start-up ran inside React's hydration, before the console reached the screen, so Lighthouse charged it to the largest paint. React DOM's start-up was about 200 ms with the intro and about 70 ms without it.

- `ParticleIntro` shows its overlay and Skip button at once, but mounts `ParticleField` only when the window has loaded (`document.readyState === "complete"`, or on `load`). The particles still form the project's name and burst as before.
- `ParticleField` waits for the one face it draws (`document.fonts.load` of Archivo 900), not `document.fonts.ready`, which waits for every font on the page.
- Keep `ParticleField` behind `next/dynamic` with `ssr: false`. Importing it directly was worse (81, 77, 84): a server-rendered canvas is hydrated with the rest of the page.
- Trade-off: on a slow connection the overlay can stay plain until the page loads. The 4.5 s safety timer still runs from mount, so no visitor waits longer than before.
- Result, live, median of 3: Software Factory 84 → 86 (86, 85, 86), with JEPA 88 and Pro-Link AI 87. Moving work until after `load` didn't lower blocking time on 2026-12-07; for the intro it lowers the largest paint, which is what the score was charging.

## Update 2026-12-15: four projects renamed to match Jin's résumé

Software Factory, JEPA, Human In Tech Agent and Security Sweep are now AI Build Factory, Builder's Helm, HITM Agent and Defense Force, and the island lists its projects in the résumé's order. The sections above keep the old names, as they were written.

- Each project keeps its `id`, `slug` and address, so old links still open.
- The AI Build Factory's console still replays the first version, Software Factory, and is labelled that way: the first version and the 12-agent team are not one automated system.
- The buildings, themes and stills are unchanged.

## Superseded in part, 2026-12-17

ADR 0006 replaced the island home page and, for the AI Build Factory, this page design: its network graph, particle intro and own fonts are gone. The other case studies still follow this record until they become blueprint pages.
