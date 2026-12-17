# 6. The home page is one machine, the Builder's Helm

Date: 2026-12-16
Status: accepted (Jin: "This should be our template for now"); supersedes ADR 0004 and the home page of ADR 0002

## Context

The island (ADR 0002) showed projects as separate buildings. Jin wanted the page to say one thing about him: he is a builder and solution architect, with Builder's Helm as the theme. He had also found the drawing style he wants to be known for, visual blueprints of real systems, and wanted the ones he made for the AI Build Factory and Pro-Link AI shown on the site itself.

## Decision

- **One machine** stands behind the page, drawn like a blueprint. Scrolling takes it apart; each part slides out with labels naming the software on it; then the pieces become the web of that software; then Experience builds it again, role by role.
- **The words are HTML**, in reading order, and don't depend on the 3D. `HelmHome` works out which part and role the scroll is on; `LiveMachine` only illustrates it. Without WebGL the still stays and the words still change. Without JavaScript the parts stand one under another.
- **The helm is the navigation** (Jin: "it's like you're steering through everything"). On the first page a ring stands round the big wheel with a rail for each section: point at one and the wheel turns to it, its rail lights and the machine acts it out; let go, or click, and the page sails there. The names used to float round the wheel with nothing between them, which looked loose (Jin, 2026-12-17). The ring is 3D, in the wheel's own plane, so the orange handle always meets its rail, and the machine can turn inside it while the names stay put. After that a smaller helm sits half below the bottom of the screen, turns as the page scrolls, and can be turned by hand. One number, the **course** (`course.ts`), ties both to the scroll. A compass strip in the top bar was tried beside it; Jin picked the helm. The names are ordinary links, so they work from the keyboard, with a screen reader and without JavaScript.
- **Working drawings** (`Drawings.tsx`) are redrawn as live SVG from the same coordinates as Jin's originals. Private details are left out at the source.
- **Dark and light**: ink is dark mode and the default, paper is light mode. The visitor's choice is remembered in `localStorage`; a script in the layout applies it before the first paint. A case study keeps its own colours until it becomes a blueprint page (below).
- **Human In Tech** is one project: the website and HITM Agent together, as the technology department Jin runs.
- **Services** is a new section: what Jin can build for someone, each backed by work he has done.
- **A product for business owners** (Jin, 2026-12-17: "treat it like an actual product"). The second button beside Email goes to Services, the résumé is one link in About, and a project page shows the work without a note about its code.

## Consequences

- The island and the dive are removed. Their buildings stay on the case studies (`case/three/buildings.tsx`).
- three.js still waits for the visitor's first move, behind a **still**. The live machine takes over from the still whole, shakes itself loose and locks back together.
- The still must match the live machine. Its place and size in `helm.module.css` (`.still`) repeat the `hero` pose in `LiveMachine.tsx`: change both. Retake the four stills in `src/components/helm/stills/` when the machine or its colours change: photograph the canvas alone, with no background, at `/?motion=reduced&look=ink` and `look=paper`, at 1440x900 and 390x844 (2x), cropped to the `.still` box. The wheel in them points at "How I build", where the live one starts.
- The plates are client components so their shapes aren't sent twice, as HTML and as React data.
- Speed, local Lighthouse on a simulated phone, served compressed: 76, against 81 for the island home. It was 62 with the machine loading on arrival and 74 before the plates stopped being sent twice. Blocking time is 20 to 40 ms. Most of the rest is the framework charge described in ADR 0002.
- The scroll through the machine can't be tested in jsdom beyond which words show. Check it by eye at desktop and phone width before merging.

## Addendum, 2026-12-17: case studies become blueprint pages

Jin chose to have each project page open as its part of the machine, in the same look, one page at a time. The AI Build Factory is the first. This replaces ADR 0002's design for that page: its network graph, its particle intro and its two fonts are gone; the console that replays the first version stays.

- `CrewStage` holds the words and works out the step from the scroll; `LiveCrew` and `crewMachine.ts` draw it. The teams and their cylinders are data in `crew.ts`. The shapes come from `machine.ts`, so the crew looks the same here and on the home page.
- Each agent is a piece of its own here, so it can move by itself. On the home page the crew is one part.
- The order on the page (ship, then improve) is the order of the work. The order round the engine is the home page's.
- `.crewStill` in `helm.module.css` repeats the `hero` pose in `LiveCrew.tsx`: change both, and retake `stills/crew-ink.webp` and `crew-paper.webp` when the machine or its colours change.
- The bar is `CaseNav`, not the helm: the helm steers the home page only.
