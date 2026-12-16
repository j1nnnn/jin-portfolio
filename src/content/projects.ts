// DRAFT content for the case studies. Every claim is quoted or closely paraphrased from cv.md or
// article-digest.md (career-ops). Don't add a number or a claim that isn't in one of those files.

export type ProjectId = "prolink" | "factory" | "jepa" | "home" | "hitagent" | "sweep" | "fantasy" | "citibike" | "agent" | "patent";

/** The projects with a 3D building. Home came after the island, so it has a drawing instead. */
export type BuildingId = Exclude<ProjectId, "home">;

export type Theme = { bg: string; ink: string; muted: string; accent: string; panel: string };

export type Project = {
  id: ProjectId;
  slug: string;
  name: string;
  introWord: string;
  status: string;
  blurb: string;
  privateRepo: boolean;
  /** One of Jin's main projects, with a building on the island. The others keep their page, linked from Experience. */
  onIsland: boolean;
  theme: Theme;
  /** Why Jin built it, shown before everything else. One link inside the text. */
  why?: { before: string; link: { label: string; href: string }; after: string };
  /** What was built: plain points, then any parts, for a project that is several tools in one. */
  built: (string | BuiltPart)[];
  /** Whose work it builds on. Shown right under what was built. */
  credit?: string;
  /** Where it's going. Always labelled as a goal, so it can't read as built. */
  goal?: string;
  numbers: { value: string; label: string }[];
  stack: string[];
  link?: { label: string; href: string };
  /**
   * Screens for a private project, whose code can't be shown. A shot without an image is a designed
   * placeholder; to add one, put the file in public/shots/ and set `image` to "/shots/<file>".
   * Pro-Link AI shots must never show the coach's or a student's face or name.
   */
  shots?: Shot[];
};

export type BuiltPart = { part: string; points: string[] };

export type Shot = { caption: string; image?: string };

export const projects: Project[] = [
  {
    id: "factory",
    slug: "software-factory",
    name: "AI Build Factory",
    introWord: "AI Build Factory",
    status: "Personal, 2026 to present",
    blurb: "A team of 12 Claude Code agents that plans, builds and reviews software in isolation, with me approving every merge.",
    privateRepo: true,
    onIsland: true,
    theme: { bg: "#1a1426", ink: "#ede7f6", muted: "#a99cc2", accent: "#ffb547", panel: "#241c35" },
    built: [
      "One agent leads and hands out the work. The others plan, build test-first, review and open pull requests.",
      "Isolated on WSL with a separate Linux user and firewall rules: no keys, no route to the home network, no merge rights.",
      "Packaged to run in Docker Sandboxes, where one command starts all 12 agents.",
      "The first version, Software Factory, is a Python orchestrator: LLM judges triage tickets, budget caps limit each run, and a secret scan runs before any draft PR.",
    ],
    credit: "Adapted from another engineer's setup on OpenRig, an open-source framework.",
    numbers: [
      { value: "12", label: "Claude Code agents on the team" },
      { value: "16 of 16", label: "isolation checks passed" },
      { value: "5", label: "PRs merged by the team across two products" },
      { value: "18", label: "PRs merged by Software Factory, the first version, at a median of $0.76 per build" },
    ],
    stack: ["Claude Code", "OpenRig", "Docker Sandboxes", "WSL", "Linux", "Python", "MCP", "SQLite"],
    shots: [
      { caption: "The first version, Software Factory: a worker's draft pull request, with its verify and secret-scan results" },
      { caption: "The first version's SQLite ledger of cost and latency per run" },
    ],
  },
  {
    id: "jepa",
    slug: "jepa",
    name: "Builder's Helm",
    introWord: "Builder's Helm",
    status: "Personal, in daily use since November 2026",
    blurb:
      "My personal AI system: a 3D space for building software visually, a tool that teaches me anything I point it at, and a planner that runs my day.",
    privateRepo: true,
    onIsland: true,
    theme: { bg: "#eef6f5", ink: "#12302e", muted: "#4d6b68", accent: "#12a39a", panel: "#ffffff" },
    built: [
      {
        part: "3D builder",
        points: [
          "Say \"map this project\" to Claude, and its software appears as a 3D map of screens, services, data stores and outside APIs.",
          "The map redraws live as Claude edits it. I view it on XREAL glasses, with a stereo view for depth.",
        ],
      },
      {
        part: "Learning tool",
        points: [
          "Claude turns a question into an interactive lesson with hands-on labs.",
          "I rebuild it from memory, and a second Claude run checks my version against the sources. Then I teach it back.",
          "Lessons publish to a private library I can open on any device. A few words of feedback become a ticket that improves the lesson.",
        ],
      },
      {
        part: "Planner",
        points: ["Builds a time-blocked day from my calendar and goals, and checks in through GitHub issues."],
      },
    ],
    goal: "The Helm runs on Claude today. The goal is for it to grow into its own reasoning model.",
    numbers: [
      { value: "1,000+", label: "tests" },
      { value: "91", label: "merged PRs" },
      { value: "19", label: "architecture decisions" },
    ],
    stack: ["Three.js", "Node.js", "XREAL glasses", "Python", "Supabase Postgres", "GitHub Actions", "Claude Code"],
    shots: [
      { caption: "The 3D map of a project" },
      { caption: "An interactive lesson in its lab" },
      { caption: "The lesson library" },
    ],
  },
  {
    // Never say it holds every MCP server (it holds one) or that it cut token use (the test missed its target).
    // Private repo: no link, file path, rules text or folder name.
    id: "home",
    slug: "home-repo",
    name: "Home Repo",
    introWord: "Home Repo",
    status: "Personal, built December 2026, in use by four projects",
    blurb: "One private repo that gives my projects and both of my computers the same AI setup. Each project turns on only what it needs.",
    privateRepo: true,
    onIsland: false,
    theme: { bg: "#1c1b19", ink: "#f3f1ec", muted: "#bdb7aa", accent: "#e89a5c", panel: "#262420" },
    built: [
      "My AI setup used to live on one PC with no version history, and every project loaded all of it. Now one repo holds the shared rules, 18 skills in three plugins, and a setup command for a new computer.",
      "The guards are code, not instructions. They stop an agent from pushing to main, merging a pull request or changing an approval label without me. If a guard fails, the action is blocked.",
      "I say \"handoff\" on one computer and \"pickup\" on the other. The ticket carries the work between them.",
      "When I make the same correction twice in one project, an agent proposes it as a rule, in a pull request that I approve.",
    ],
    credit: "The idea follows Matt Pocock's Home Repo pattern. Running it as a plugin marketplace too was my decision. Built with Claude Code under my direction.",
    numbers: [
      { value: "397", label: "automated tests, all passing" },
      { value: "17", label: "merged PRs" },
      { value: "4", label: "projects connected" },
      { value: "2", label: "computers sharing one setup" },
    ],
    stack: ["Node.js", "Claude Code plugins", "Claude Code hooks", "GitHub", "Linear"],
  },
  {
    id: "prolink",
    slug: "pro-link-ai",
    name: "Pro-Link AI",
    introWord: "Pro-Link AI",
    status: "Personal project, in production use",
    blurb: "Golf swing analysis with an AI coaching layer, used by a golf coach in South Korea at least twice a week.",
    privateRepo: true,
    onIsland: true,
    theme: { bg: "#0f1a24", ink: "#ece9e2", muted: "#8fa3b3", accent: "#3fe0c5", panel: "#182836" },
    built: [
      "A launcher with a state machine (git pull, dependency check, smoke test, service restart, rollback on failure) for zero-downtime private distribution.",
      "Smoke-test-gated rollouts with automatic rollback, and a Cloudflare Workers telemetry relay.",
      "Ready for the AI to fail: a circuit breaker, rate limiting, prompt-injection defenses, and a check that flags any number the model didn't get from the measurements.",
      "Full Korean and English i18n, and a real feedback loop with a non-technical end user.",
      "AI-directed development with Claude Code, with ADRs and formal premortems before major features.",
    ],
    numbers: [
      { value: "1,100+", label: "automated tests (850 backend, 290 frontend)" },
      { value: "440+", label: "commits since February 2026" },
      { value: "~170", label: "translated strings, Korean and English" },
    ],
    stack: ["Next.js 14", "React 18", "TypeScript", "FastAPI", "Anthropic API", "MediaPipe", "Turborepo", "Cloudflare Workers"],
    shots: [
      { caption: "The live swing view, with the pose overlay and fault markers" },
      { caption: "A swing compared side by side with a pro's" },
      { caption: "The same screen in Korean and in English" },
    ],
  },
  {
    // The company's whole technology side, as one project (Jin, 2026-12-16). His title is his résumé's: Technology Lead.
    // Never name the owner, the business's contact details or where its leads come from.
    id: "hitagent",
    slug: "human-in-tech-agent",
    name: "Human In Tech",
    introWord: "Human In Tech",
    status: "Technology Lead, part-time, 2026 to present",
    blurb:
      "My family's business, where I run the whole technology department: the live website, and the outreach agent the business uses to email contractors.",
    privateRepo: true,
    onIsland: true,
    theme: { bg: "#0f1714", ink: "#e9f3ee", muted: "#93ab9f", accent: "#3ddc84", panel: "#17231e" },
    built: [
      {
        part: "The website",
        points: ["I built it and I run it, live, with security headers, consent-gated analytics and structured data for search engines."],
      },
      {
        part: "HITM Agent",
        points: [
          "Works inside Google Workspace. It imports construction leads and scores projects with rules the owner can adjust.",
          "Drafts emails from templates and sends only the ones the owner ticks, under a daily limit.",
          "The weighted scoring was built by the AI Build Factory.",
        ],
      },
      {
        part: "The department",
        points: ["I run its technology on my own, and I run the cold email outreach."],
      },
    ],
    goal: "An AI-native business, starting with marketing. There's no AI model inside HITM Agent yet: AI drafting is planned.",
    numbers: [
      { value: "2", label: "systems in use: the website and the agent" },
      { value: "129", label: "tests on the agent" },
      { value: "15", label: "merged PRs on the agent" },
    ],
    stack: ["Next.js", "TypeScript", "Tailwind", "Google Apps Script", "Google Workspace", "Gmail"],
  },
  {
    id: "sweep",
    slug: "security-sweep",
    name: "Defense Force",
    introWord: "Defense Force",
    status: "Personal, in daily use since October 2026",
    blurb: "A fleet of security agents that watches my GitHub repos, PC, Wi-Fi, live sites and AI agent permissions.",
    privateRepo: true,
    onIsland: true,
    theme: { bg: "#fff8ee", ink: "#2a1d10", muted: "#6f5a45", accent: "#d9480f", panel: "#ffffff" },
    why: {
      before: "Security worried me from the first agents I built. Then came agent swarms, the ",
      link: { label: "Hugging Face breach", href: "https://huggingface.co/blog/security-incident-july-2026" },
      after:
        " in July 2026 and other attacks. Building software has become easy, so I think security is now the biggest concern.",
    },
    built: [
      "One agent per layer, and a Commander that rates every finding and links related ones into incidents.",
      "Read-only, and it fails closed: if it can't read something, that's a warning, never a pass.",
      "Its command hub is a 3D night sea. Each security post is a turtle ship around the Commander's flagship, and it glows by its worst finding. Click a ship to read its findings.",
      "The turtle ties it to Builder's Helm, whose mascot is going to be a sea turtle.",
    ],
    numbers: [
      { value: "22", label: "repos covered" },
      { value: "191", label: "tests" },
      { value: "19", label: "merged PRs" },
    ],
    stack: ["Python", "GitHub CLI", "Claude Code", "Three.js"],
    // Jin supplies this image. It must show made-up findings, never a real finding, repo, network or device name.
    shots: [{ caption: "The command hub, with the fleet at sea (made-up findings)" }],
  },
  {
    id: "fantasy",
    slug: "fantasy-forecast",
    name: "Fantasy Forecast",
    introWord: "Fantasy Forecast",
    status: "Personal prototype",
    blurb: "A fantasy basketball draft room for Yahoo 9-category leagues: a draft board, punt builds and live pick advice.",
    privateRepo: true,
    onIsland: true,
    theme: { bg: "#0e1630", ink: "#eef1fb", muted: "#9aa6c8", accent: "#ff8a3d", panel: "#18224a" },
    built: [
      "A draft board, punt builds and live pick advice for Yahoo 9-category leagues.",
      "A point-in-time backtest that reports rank Spearman, Brier score and MAE against preset pass/fail targets.",
      "Part of it was built by Software Factory, the first version of my AI Build Factory, then reviewed and merged by me.",
    ],
    numbers: [],
    stack: ["Python", "pandas", "nba_api", "Streamlit"],
  },
  {
    id: "citibike",
    slug: "citi-bike-forecasting",
    name: "Citi Bike demand forecasting",
    introWord: "Citi Bike",
    status: "Research · Georgia Tech CSE 6242 team project, 2026",
    blurb: "Research for my M.S. in Analytics at Georgia Tech: forecasting Citi Bike demand across New York from public bike, subway, weather and bike-route data.",
    privateRepo: true,
    onIsland: true,
    theme: { bg: "#f2f5fb", ink: "#14213d", muted: "#4f5b7a", accent: "#2a6df4", panel: "#ffffff" },
    built: [
      "A Python data pipeline turning public Citi Bike, MTA subway, weather and bike-route data into an H3 cell-by-hour panel with external features, under a fixed data contract.",
      "Resumable steps, an end-to-end pytest test and a validation report.",
      "The team's interactive map UI (React, Vite, deck.gl H3 layers) over the model outputs and cleaned datasets.",
    ],
    numbers: [],
    stack: ["Python", "H3", "pytest", "React", "Vite", "deck.gl"],
  },
  {
    id: "agent",
    slug: "claude-api-agent",
    name: "Claude API agent",
    introWord: "Test Agent",
    status: "Wells Fargo, in production",
    blurb: "A production Claude API agent that generates, validates and self-heals Playwright test scripts.",
    privateRepo: false,
    onIsland: false,
    theme: { bg: "#f4f2ff", ink: "#1f1640", muted: "#5b5280", accent: "#7c5cff", panel: "#ffffff" },
    built: [
      "Designed the agent: it generates Playwright test scripts, validates them, and self-heals them when they break.",
      "Built the evaluation framework that measures it.",
      "Built the confidence-gated rollouts that decide when its output ships.",
    ],
    numbers: [],
    stack: ["Claude API", "Playwright", "TypeScript"],
  },
  {
    id: "patent",
    slug: "patent",
    name: "Patent US 12,470,530 B2",
    introWord: "Patent",
    status: "Co-inventor, granted November 2025",
    blurb: "System and Method for Securing Financial Entity Networks.",
    privateRepo: false,
    onIsland: false,
    theme: { bg: "#14161a", ink: "#f1ede4", muted: "#a59f92", accent: "#e3b341", panel: "#1e2127" },
    built: [
      "Identified an architectural gap in enterprise financial network security.",
      "Engineered the solution.",
      "Presented the technical and business ROI to senior leadership for USPTO filing.",
    ],
    numbers: [],
    stack: [],
    link: { label: "Read the public patent record", href: "https://patents.google.com/patent/US12470530B2/en" },
  },
];

export const bySlug = (slug: string) => projects.find((p) => p.slug === slug);
export const byId = (id: ProjectId) => projects.find((p) => p.id === id)!;

/** Jin's main projects, in his résumé's order: the buildings and the chip row. */
export const islandProjects = projects.filter((p) => p.onIsland);
