# 2. The island is the home page; each case study has its own theme

Date: 2026-11-08
Status: accepted (Jin chose it from four prototypes; prototype kept on branch `prototype/portfolio-draft-1`)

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
- Case studies still load their 3D on arrival (the particle intro); `/work/jepa` scores about 67.
