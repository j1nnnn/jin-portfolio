import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { experience, otherProjects, proofLabel, skills } from "@/content/personal";
import { projects } from "@/content/projects";
import { track } from "@/lib/analytics";
import { askForCalmVersion, setReducedMotion, takeOffScreen } from "@/test/setup";
import { aim, notch } from "@/components/helm/course";
import Home from "./page";

// Boundaries faked for Seam A: the analytics client, and the 3D machine, since WebGL can't run in jsdom.
// The stub reports ready the way the real one does once it has drawn.
vi.mock("@/lib/analytics", () => ({ track: vi.fn() }));
vi.mock("@/components/helm/LiveMachine", () => ({
  default: ({ step, reduced, onReady }: { step: number; reduced: boolean; onReady: () => void }) => {
    queueMicrotask(onReady);
    return <div data-testid="machine" data-step={step} data-reduced={String(reduced)} />;
  },
}));

/** The hero's contact actions: the first on the page, above the Contact section. */
const hero = {
  link: (name: string) => screen.getAllByRole("link", { name })[0],
  copy: () => screen.getAllByRole("button", { name: "Copy email address" })[0],
  status: () => screen.getAllByRole("status")[0],
};
const region = (name: string) => screen.getByRole("region", { name });
const PHONE_NUMBER = /\+?\d[\d\s().-]{8,}\d/;

describe("home page", () => {
  it("tells the visitor who Jin is", () => {
    render(<Home />);
    expect(screen.getByRole("heading", { level: 1, name: "Jinwoo Lim" })).toBeInTheDocument();
    // Non-breaking spaces keep each "·" off the start of a line; they read as plain spaces.
    expect(document.body.textContent!.replace(/\s+/g, " ")).toContain("Engineer · Inventor · Builder · Architect");
    expect(screen.getByText("To me, technology and business are one craft. I see every problem from the top view, put the sharpest AI tools to work on everything below, and experiment until an idea works.")).toBeInTheDocument();
  });

  it("tells search engines who Jin is, with nothing the site doesn't already show", () => {
    const { container } = render(<Home />);
    const script = container.querySelector('script[type="application/ld+json"]');
    expect(JSON.parse(script!.textContent!)).toEqual({
      "@context": "https://schema.org",
      "@type": "Person",
      name: "Jinwoo Lim",
      description: "Engineer · Inventor · Builder · Architect",
      url: "https://jin-portfolio.jinnnn-dev.workers.dev/",
    });
  });

  it("offers ways to reach Jin", () => {
    render(<Home />);
    expect(hero.link("Email")).toHaveAttribute("href", "mailto:devj49i@outlook.com");
    expect(hero.link("What I can build for you")).toHaveAttribute("href", "/#services");
    // No booking link yet: the button stays off until Jin has one.
    expect(screen.queryByRole("link", { name: "Book a call" })).not.toBeInTheDocument();
  });

  it("lets a visitor without a mail app copy the email address", async () => {
    const user = userEvent.setup(); // installs a clipboard stub
    render(<Home />);
    await user.click(hero.copy());
    expect(await navigator.clipboard.readText()).toBe("devj49i@outlook.com");
    expect(hero.status()).toHaveTextContent("Email address copied");
  });

  it("counts which contact action a visitor uses", async () => {
    const user = userEvent.setup();
    render(<Home />);
    for (const name of ["Email", "What I can build for you"]) {
      const link = hero.link(name);
      link.addEventListener("click", (e) => e.preventDefault()); // jsdom can't navigate
      await user.click(link);
    }
    await user.click(hero.copy());
    expect(vi.mocked(track).mock.calls).toEqual([["email"], ["services"], ["copy_email"]]);
  });

  it("offers the same ways to reach Jin again in the Contact section", () => {
    render(<Home />);
    const contact = region("Contact");
    expect(within(contact).getByRole("link", { name: "Email" })).toHaveAttribute("href", "mailto:devj49i@outlook.com");
    expect(within(contact).getByRole("button", { name: "Copy email address" })).toBeInTheDocument();
  });

  it("is a site for people with something to build: the résumé is one link, in About", () => {
    render(<Home />);
    const resume = screen.getByRole("link", { name: "Download résumé" });
    expect(region("About")).toContainElement(resume);
    expect(resume).toHaveAttribute("href", "/resume.pdf");
    expect(resume).toHaveAttribute("download", "Jinwoo_Lim_Resume.pdf"); // saved under his name, not "resume.pdf"
  });

  it("puts its sections in the menu's order", () => {
    render(<Home />);
    const order = ["Work", "Experience", "Skills", "About", "Services", "Contact"].map(region);
    for (let i = 1; i < order.length; i++) {
      expect(order[i - 1].compareDocumentPosition(order[i]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
  });

  it("shows no phone number and none of the projects' old names", () => {
    render(<Home />);
    expect(document.body.textContent).not.toMatch(/JEPA|Security Sweep|Software Factory|Human In Tech Agent/);
    for (const name of ["Work", "Experience", "About", "Services", "Contact"]) expect(region(name)).not.toHaveTextContent(PHONE_NUMBER);
  });

  it("puts every section's words in the prerendered page, readable with JavaScript off", () => {
    const html = renderToString(<Home />);
    for (const text of ["I approve every merge.", "18 skills", "The work, drawn up", "Sole architect of the Playwright", "Every skill, with proof", "By day I&#x27;m a full-stack engineer", "What I can build for you", "mailto:devj49i@outlook.com"]) {
      expect(html).toContain(text);
    }
  });
});

describe("the machine", () => {
  /** The visitor's first move, which loads the machine. tests/test_machine_waits_... covers the wait. */
  const move = () => act(() => void window.dispatchEvent(new Event("touchstart")));

  it("moves even when the visitor's OS asks for reduced motion (ADR 0003)", async () => {
    setReducedMotion(true);
    render(<Home />);
    move();
    expect(await screen.findByTestId("machine")).toHaveAttribute("data-reduced", "false");
  });

  it("holds still for a visitor who asks for the calm version", async () => {
    askForCalmVersion();
    render(<Home />);
    move();
    expect(await screen.findByTestId("machine")).toHaveAttribute("data-reduced", "true");
  });

  it("names each part as the visitor scrolls it out", async () => {
    render(<Home />);
    move();
    const machine = await screen.findByTestId("machine");
    // jsdom has no layout: the region is 11 screens tall, and `progress` of the way past.
    const vh = window.innerHeight, scrollable = 10 * vh;
    const apart = region("How I build");
    const scrollTo = (progress: number) => {
      vi.spyOn(apart, "getBoundingClientRect").mockReturnValue({ top: -progress * scrollable, height: scrollable + vh } as DOMRect);
      act(() => void window.dispatchEvent(new Event("scroll")));
    };
    const shown = () => [...apart.querySelectorAll("[data-on] h2")].map((h) => h.textContent);

    scrollTo(0);
    expect(shown()).toEqual(["Step inside how I build"]);
    const seen: string[] = [];
    for (let p = 0.12; p <= 1; p += 0.02) {
      scrollTo(p);
      const [name, ...more] = shown();
      expect(more).toEqual([]);
      if (seen.at(-1) !== name) seen.push(name!);
      expect(machine).toHaveAttribute("data-step", String(seen.length - 1)); // the words and the 3D agree
    }
    expect(seen).toEqual(["Builder's Helm", "The map", "The crew", "The wall", "The gate", "The keel"]);
  });

  it("credits the people whose ideas it builds on", () => {
    render(<Home />);
    const apart = region("How I build");
    expect(apart).toHaveTextContent("Adapted from another engineer's setup on OpenRig, an open-source framework.");
    expect(apart).toHaveTextContent("The idea follows Matt Pocock's Home Repo pattern.");
  });
});

describe("the Work section", () => {
  it("opens with the three projects he leads with, each linking to its case study", () => {
    render(<Home />);
    const leads = within(region("Work")).getAllByRole("article");
    expect(leads.map((a) => within(a).getByRole("heading", { level: 3 }).textContent)).toEqual(["AI Build Factory", "Pro-Link AI", "Human In Tech"]);
    expect(leads.map((a) => within(a).getByRole("link", { name: "Read the case study" }).getAttribute("href"))).toEqual([
      "/work/software-factory",
      "/work/pro-link-ai",
      "/work/human-in-tech-agent",
    ]);
  });

  it("shows Human In Tech as one project: the website and HITM Agent, run by Jin", () => {
    render(<Home />);
    const hit = within(region("Work")).getAllByRole("article")[2];
    expect(hit).toHaveTextContent("I run the whole technology department");
    expect(hit).toHaveTextContent("The website");
    expect(hit).toHaveTextContent("HITM Agent");
    expect(hit).toHaveTextContent("Nothing goes out without the owner.");
  });

  it("links the rest of his projects to their case studies", () => {
    render(<Home />);
    const links = within(within(region("Work")).getByRole("list", { name: "More projects" })).getAllByRole("link");
    expect(links.map((a) => [within(a).getByRole("heading", { level: 3 }).textContent, a.getAttribute("href")])).toEqual([
      ["Builder's Helm", "/work/jepa"],
      ["Home Repo", "/work/home-repo"],
      ["Defense Force", "/work/security-sweep"],
      ["Fantasy Forecast", "/work/fantasy-forecast"],
      ["Citi Bike demand forecasting", "/work/citi-bike-forecasting"],
    ]);
  });

  const others = () => screen.getByRole("list", { name: "Some others I've built" });

  it("ends with Jin's smaller projects", () => {
    render(<Home />);
    expect(within(others()).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "TurfGamePersonal · in developmentA deterministic, engine-free simulation of an 8-faction territory game with a Godot front end; milestones M0 to M3 closed, M4 in progress.",
      "Smart City of AuroraUniversity · 1st place midtermA full-stack smart city platform for the City of Aurora, IL; top 5 overall.",
    ]);
  });

  it("links a smaller project only to a live site, and only once one is set: the code is private", () => {
    const { unmount } = render(<Home />);
    expect(within(others()).queryByRole("link")).not.toBeInTheDocument();
    unmount();

    const aurora = otherProjects.find((p) => p.id === "aurora")!;
    aurora.liveUrl = "https://aurora.example.com/";
    try {
      render(<Home />);
      expect(within(others()).getByRole("link", { name: "Smart City of Aurora" })).toHaveAttribute("href", "https://aurora.example.com/");
    } finally {
      delete aurora.liveUrl;
    }
  });
});

describe("the Experience section", () => {
  const roles = [
  {
    dates: "2023 – present",
    org: "Wells Fargo",
    title: "Software Engineer",
    scope: "Wealth & Investment Management Technology",
    points: [
      "Building a greenfield investment management platform, touching millions in client assets, that financial advisors use to maintain and reallocate client portfolios.",
      "Sole architect of the Playwright test-automation framework that is the release gate for a 20-person program: zero critical defects across every production release.",
      "Designed a production Claude API agent that generates, validates and self-heals test scripts, with its evaluation framework and confidence-gated rollouts.",
      "Led a workstream across a US and an India-based team, and acted as Product Owner during the test-automation phase.",
    ],
    link: { name: "About the Claude API agent", href: /\/work\/claude-api-agent$/ },
  },
  {
    dates: "2026 – present",
    org: "Pro-Link AI",
    title: "Creator and Engineer · Personal project",
    scope: "Built for a golf coach in South Korea, in use by him in production",
    points: [
      "Real-time pose estimation, 9 biomechanical fault detectors and a pro-swing comparator.",
      "A Claude coaching layer in English and Korean, guarded against prompt injection and invented numbers.",
      "1,100+ automated tests and smoke-test-gated rollouts with automatic rollback.",
    ],
    link: { name: "Read the case study", href: /\/work\/pro-link-ai$/ },
  },
  {
    dates: "2022 – 2023",
    org: "Wells Fargo",
    title: "Technology Analyst",
    scope: "Cloud Modernization & Innovation",
    points: [
      "Co-inventor, US Patent 12,470,530 B2, System and Method for Securing Financial Entity Networks (granted November 2025).",
      "Three top-5 hackathon finishes, each a 48-hour build: top 3, top 4 (with executive sponsorship) and top 5.",
      "Zero-downtime cloud migration of legacy investment apps.",
    ],
    link: { name: "About the patent", href: /\/work\/patent$/ },
  },
  {
    dates: "2021",
    org: "Wells Fargo",
    title: "Technology Intern",
    scope: "Early Careers program",
    points: [
      "Built automated unit test suites that caught critical pre-production defects.",
      "Co-led onboarding for 50+ incoming engineers; leadership adopted the model for future cohorts.",
    ],
  },
];

  const cards = () => within(region("Experience")).getAllByRole("article");

  it("builds Jin's four roles up from the oldest, in his CV's words", () => {
    render(<Home />);
    const oldestFirst = [roles[3], roles[2], roles[0], roles[1]]; // Pro-Link AI began after the Wells Fargo role
    expect(cards()).toHaveLength(4);
    cards().forEach((card, i) => {
      const role = oldestFirst[i];
      for (const text of [role.dates, role.org, role.title, role.scope]) expect(within(card).getByText(text)).toBeInTheDocument();
      expect(within(card).getAllByRole("listitem").map((li) => li.textContent)).toEqual(role.points);
      const links = within(card).queryAllByRole("link");
      expect(links.map((a) => a.textContent)).toEqual(role.link ? [role.link.name] : []);
      if (role.link) expect(links[0]).toHaveAttribute("href", expect.stringMatching(role.link.href));
    });
  });

  it("marks the role the visitor has scrolled to", () => {
    render(<Home />);
    const vh = window.innerHeight, scrollable = 4 * vh;
    const scrollTo = (progress: number) => {
      vi.spyOn(region("Experience"), "getBoundingClientRect").mockReturnValue({ top: -progress * scrollable, height: scrollable + vh } as DOMRect);
      act(() => void window.dispatchEvent(new Event("scroll")));
    };
    const marked = () => within(screen.getByRole("list", { name: "Roles" })).getAllByRole("button").filter((b) => b.hasAttribute("aria-current")).map((b) => b.textContent);
    expect(marked()).toEqual(["A2021"]);
    scrollTo(0.6);
    expect(marked()).toEqual(["C2023 – present"]);
    scrollTo(1);
    expect(marked()).toEqual(["D2026 – present"]);
  });
});

describe("the Skills section", () => {
  const GROUPS = [
  ["AI & Agentic", ["Claude API", "Agentic workflows", "MCP servers", "Context engineering", "LLM evaluation", "RAG pipelines", "Computer vision"]],
  ["Languages", ["TypeScript", "Python", "Java", "C# / .NET"]],
  ["Frontend", ["React", "Next.js", "Three.js", "deck.gl", "Angular", "Micro-frontends"]],
  ["Backend", ["Spring Boot", "Kafka", "FastAPI", "Cloudflare Workers", "Docker", "Google Apps Script"]],
  ["Data", ["MongoDB", "Data pipelines", "Model backtesting"]],
  ["Quality", ["Playwright", "Release gates", "Deterministic simulation", "Security automation"]],
  ["Leadership", ["Product ownership", "Cross-team leadership"]],
] as const;

  /** Each skill as the page lists it: its name, then the work that proves it. */
  const listed = (group: string) => {
    const list = within(region("Skills")).getByRole("region", { name: group });
    return [...list.querySelectorAll("dl > div")].map((d) => [d.querySelector("dt")!.textContent, d.querySelector("dd")!.textContent]);
  };

  it("lists every skill, grouped", () => {
    render(<Home />);
    for (const [group, names] of GROUPS) expect(listed(group).map(([name]) => name)).toEqual(names);
  });

  it("names the work behind each skill", () => {
    render(<Home />);
    const proof = Object.fromEntries(GROUPS.flatMap(([group]) => listed(group)));
    expect(proof["Claude API"]).toBe("Wells Fargo · Software Engineer, Pro-Link AI, AI Build Factory");
    expect(proof["RAG pipelines"]).toBe("Wells Fargo · Technology Analyst");
    expect(proof["Next.js"]).toBe("Pro-Link AI, Human In Tech");
    for (const [name, work] of Object.entries(proof)) expect(work, name).not.toBe("");
  });

  it("backs every skill with at least one proof, each naming a real entry", () => {
  expect(skills.map((sk) => sk.name)).toEqual(GROUPS.flatMap(([, names]) => names));
  const entries = new Set<string>([
    ...experience.map((e) => e.id),
    ...projects.map((p) => p.id),
    ...otherProjects.map((p) => p.id),
  ]);
  for (const sk of skills) {
    expect(sk.proofs.length, sk.name).toBeGreaterThan(0);
    for (const id of sk.proofs) {
      expect(entries.has(id), `${sk.name} → ${id}`).toBe(true);
      expect(proofLabel(id), id).toBeTruthy();
    }
  }
});
});

describe("the About section", () => {
  it("tells the visitor about Jin in his own words, his numbers and what he does beyond the code", () => {
    render(<Home />);
    const about = region("About");
    expect(within(about).getByRole("heading", { level: 2, name: "Hi, I'm Jin." })).toBeInTheDocument();
    for (const text of [
      "By day I'm a full-stack engineer at Wells Fargo, building investment software for financial advisors, from the UI and microservices down to the databases and the cloud, with an AI layer on top. I stepped in as my team's acting technical product owner and still design stories with our product owners, so I build close to the people who use it, and I brief senior leadership on release readiness every cycle.",
      "Outside work I run the AI Build Factory, 12 Claude Code agents that plan, build and review software while I approve every merge, and use Builder's Helm, my personal AI system, to see software in 3D, learn and plan my day. I also bring AI and automation to small businesses: Pro-Link AI, which a golf coach in South Korea uses at least twice a week, and HITM Agent, the outreach agent for my family's business.",
    ]) expect(within(about).getByText(text)).toBeInTheDocument();
    for (const [label, value] of [
      ["years shipping production systems", "4+"],
      ["granted US patent", "1"],
      ["top-5 hackathon finishes", "3"],
      ["critical defects across every release I gated", "0"],
    ]) {
      expect(within(about).getByText(label).nextElementSibling).toHaveTextContent(value);
    }
    const beyond = within(about).getByRole("list", { name: "Beyond the code" });
    expect(within(beyond).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "M.S. Analytics, AI/ML track, Georgia Tech (in progress)",
      "B.S. Computer Science, Cum Laude, NJIT (2018 – 2022)",
      "Co-inventor, US Patent 12,470,530 B2",
      "Chair, Early Careers Alumni Leadership Council, Wells Fargo (2023 – 2025)",
      "Chair, New Member Educator, Mentor, Theta Tau (2019 – present)",
      "Gold Member, ALPFA (2024 – present)",
    ]);
    expect(about).not.toHaveTextContent(/certif|goes here/i);
  });
});

describe("the Services section", () => {
  it("backs each service with work Jin has already done", () => {
    render(<Home />);
    const services = within(region("Services")).getAllByRole("listitem");
    expect(services.map((li) => within(li).getByRole("heading", { level: 3 }).textContent)).toEqual([
      "Agents for the back office",
      "AI apps for your customers",
      "Websites, built and run",
      "Visual blueprints",
    ]);
    const pages = projects.map((p) => `/work/${p.slug}`);
    for (const li of services) expect(pages).toContain(within(li).getByRole("link").getAttribute("href"));
  });
});

// jsdom has no layout, so the helm's stops are laid out by hand: 1000px apart, in a window 700px high.
// The calm version sails there at once, so a test can read where the page went.
describe("the helm", () => {
  const helm = () => screen.getByRole("navigation", { name: "Site" });
  const wheel = () => within(helm()).getByRole("button", { name: "Show every section" });
  const stop = (name: string) => within(helm()).getByRole("link", { name });
  // The helm reads the scroll once a frame, so what it marks is a moment behind.
  const expectMarked = (name: string) => vi.waitFor(() => expect(within(helm()).getAllByRole("link").filter((a) => a.hasAttribute("aria-current")).map((a) => a.textContent)).toEqual([name]));
  const STOPS = ["top", "how", "work", "experience", "skills", "about", "services", "contact"];
  const NAV = 56; // the top bar's height: a section stops below it
  const scrollPage = (y: number) => act(() => {
    window.scrollY = y;
    window.dispatchEvent(new Event("scroll"));
  });

  const askForFullMotion = () => window.history.replaceState(null, "", "/");

  beforeEach(() => {
    askForCalmVersion();
    vi.spyOn(window, "scrollTo").mockImplementation(((to: ScrollToOptions) => {
      window.scrollY = to.top!;
      window.dispatchEvent(new Event("scroll"));
    }) as typeof window.scrollTo);
    vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(9000);
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      const i = STOPS.indexOf(this.id);
      return new DOMRect(0, i < 0 ? 0 : i * 1000 - window.scrollY, 300, i < 0 ? 300 : 1000);
    });
    window.innerHeight = 700;
  });
  afterEach(() => {
    vi.restoreAllMocks();
    window.scrollY = 0;
    window.innerHeight = 768;
  });

  it("links to every stop on the page, each of which exists", () => {
    render(<Home />);
    const links = within(within(helm()).getByRole("list")).getAllByRole("link");
    expect(links.map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
      ["Start", "#top"],
      ["How I build", "#how"],
      ["Work", "#work"],
      ["Experience", "#experience"],
      ["Skills", "#skills"],
      ["About", "#about"],
      ["Services", "#services"],
      ["Contact", "#contact"],
    ]);
    for (const a of links) expect(document.querySelector(a.getAttribute("href")!)).toBeInTheDocument();
  });

  it("marks the stop in view as the page scrolls", async () => {
    render(<Home />);
    await expectMarked("Start");
    scrollPage(4000 - NAV);
    await expectMarked("Skills");
    scrollPage(5000 - NAV);
    await expectMarked("About");
  });

  it("sails to the stop a visitor picks, and puts it in the address", async () => {
    const user = userEvent.setup();
    render(<Home />);
    await user.click(stop("Services"));
    expect(window.scrollY).toBe(6000 - NAV);
    await expectMarked("Services");
    expect(window.location.hash).toBe("#services");
  });

  it("comes up with every section when tapped, and goes down once one is chosen", async () => {
    const user = userEvent.setup();
    render(<Home />);
    expect(wheel()).toHaveAttribute("aria-expanded", "false");
    await user.click(wheel());
    expect(wheel()).toHaveAttribute("aria-expanded", "true");
    await user.click(stop("Work"));
    expect(wheel()).toHaveAttribute("aria-expanded", "false");
  });

  it("can be worked from the keyboard: it comes up for the names, arrows steer, Escape puts it down", async () => {
    const user = userEvent.setup();
    render(<Home />);
    act(() => wheel().focus());
    await user.tab(); // onto the first name
    expect(stop("Start")).toHaveFocus();
    expect(wheel()).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{ArrowRight}");
    expect(stop("How I build")).toHaveFocus();
    expect(window.scrollY).toBe(1000);
    await user.keyboard("{Escape}");
    expect(wheel()).toHaveAttribute("aria-expanded", "false");
    expect(wheel()).toHaveFocus();
  });

  it("sails there in full motion too, and a second press goes one further", async () => {
    const user = userEvent.setup();
    askForFullMotion();
    render(<Home />);
    act(() => stop("Start").focus());
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(window.scrollY).toBeLessThan(1000); // on its way, not there at once
    await vi.waitFor(() => expect(window.scrollY).toBe(2000 - NAV), { timeout: 4000 });
  });

  it("gives the page back when the visitor scrolls during a sail, or leaves", async () => {
    const user = userEvent.setup();
    askForFullMotion();
    const { unmount } = render(<Home />);
    const settled = async () => {
      const y = window.scrollY;
      await new Promise((r) => setTimeout(r, 100));
      return window.scrollY === y;
    };
    await user.click(stop("Contact"));
    await vi.waitFor(() => expect(window.scrollY).toBeGreaterThan(0));
    fireEvent.wheel(window);
    expect(await settled()).toBe(true);
    await user.click(stop("Contact"));
    expect(await settled()).toBe(false);
    unmount();
    expect(await settled()).toBe(true);
  });

  it("leaves the browser's own Back shortcut alone", async () => {
    const user = userEvent.setup();
    render(<Home />);
    scrollPage(4000 - NAV);
    act(() => stop("Skills").focus());
    await user.keyboard("{Alt>}{ArrowLeft}{/Alt}");
    expect(window.scrollY).toBe(4000 - NAV);
  });

  it("steers the page while it's turned by hand, then settles on the nearest stop", async () => {
    render(<Home />);
    HTMLElement.prototype.setPointerCapture ??= () => {};
    // The wheel's centre is at 150, 150. From its top, a turn to the left brings the next stops up.
    fireEvent.pointerDown(wheel(), { button: 0, clientX: 150, clientY: 10 });
    const at = (deg: number) => ({ clientX: 150 + 140 * Math.sin((deg * Math.PI) / 180), clientY: 150 - 140 * Math.cos((deg * Math.PI) / 180) });
    fireEvent.pointerMove(wheel(), at(-45));
    fireEvent.pointerMove(wheel(), at(-80));
    expect(window.scrollY).toBeGreaterThan(1500);
    expect(window.scrollY).toBeLessThan(2000 - NAV);
    fireEvent.pointerUp(wheel(), at(-80));
    expect(window.scrollY).toBe(2000 - NAV);
    await expectMarked("Work");
  });
});

describe("the first page's big wheel", () => {
  const names = () => screen.getByRole("list", { name: "Steer to" });
  const lit = () => [...names().querySelectorAll("[data-on]")].map((li) => li.textContent);

  it("says what's at the place a visitor points it to", async () => {
    const user = userEvent.setup();
    render(<Home />);
    expect(lit()).toEqual(["How I build"]);
    expect(screen.getByText("The two systems behind my projects, taken apart")).toBeInTheDocument();

    await user.hover(within(names()).getByRole("link", { name: "Work" }));
    expect(lit()).toEqual(["Work"]);
    expect(screen.getByText("AI Build Factory, Pro-Link AI, Human In Tech and more")).toBeInTheDocument();
  });

  describe("under the visitor's hand", () => {
    const sailed = () => window.location.hash;
    const hold = () => names().previousElementSibling!;
    // The wheel's box is 1000px across, so its hub is at 452, 511.
    const at = (deg: number) => ({ clientX: 452 + 200 * Math.cos((deg * Math.PI) / 180), clientY: 511 - 200 * Math.sin((deg * Math.PI) / 180), button: 0, pointerType: "mouse" });
    beforeEach(() => {
      askForCalmVersion();
      vi.spyOn(window, "scrollTo").mockImplementation(() => {});
      vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 1000, 1000));
      HTMLElement.prototype.setPointerCapture ??= () => {};
    });
    afterEach(() => {
      aim.railAt = null;
      vi.restoreAllMocks();
    });

    it("goes where it points when it's turned and let go", () => {
      render(<Home />);
      fireEvent.pointerDown(hold(), at(90));
      fireEvent.pointerMove(hold(), at(50));
      expect(lit()).toEqual(["Work"]);
      expect(sailed()).toBe("");
      fireEvent.pointerUp(hold(), at(50));
      expect(sailed()).toBe("#work");
    });

    it("stays put at a tap", () => {
      render(<Home />);
      fireEvent.pointerDown(hold(), at(90));
      fireEvent.pointerUp(hold(), at(90));
      expect(sailed()).toBe("");
    });

    it("goes to the rail a visitor clicks, and forgets it when the mouse moves off", () => {
      render(<Home />);
      aim.railAt = () => 4; // the 3D's answer: About's rail
      fireEvent.pointerMove(hold(), at(17));
      expect(lit()).toEqual(["About"]);
      fireEvent.pointerDown(hold(), at(17));
      fireEvent.pointerUp(hold(), at(17));
      expect(sailed()).toBe("#about");

      window.history.replaceState(null, "", "/?motion=reduced");
      aim.railAt = () => -1;
      fireEvent.pointerLeave(hold());
      fireEvent.pointerDown(hold(), at(90));
      fireEvent.pointerUp(hold(), at(90));
      expect(sailed()).toBe("");
    });
  });

  it("clings to each place as it's turned, and lets go half way to the next", () => {
    // "How I build" is at a turn of 132.5, "Work" 36.7 degrees further round, at 95.8.
    expect(notch(132.5)).toEqual({ i: 0, turn: 132.5 });
    const nudged = notch(128.5); // 4 degrees of hand moves the wheel less than 2
    expect(nudged.i).toBe(0);
    expect(132.5 - nudged.turn).toBeGreaterThan(0);
    expect(132.5 - nudged.turn).toBeLessThan(2);
    expect(notch(115).i).toBe(0);
    expect(notch(113).i).toBe(1);
    expect(notch(114.17).turn).toBeCloseTo(114.17, 1); // no jump where one place hands over to the next
  });

  it("has every section round it as a link", () => {
    render(<Home />);
    const names = within(screen.getByRole("list", { name: "Steer to" })).getAllByRole("link");
    expect(names.map((a) => a.getAttribute("href"))).toEqual(["#how", "#work", "#experience", "#skills", "#about", "#services", "#contact"]);
  });
});

describe("dark and light mode", () => {
  const look = () => document.documentElement.dataset.look;
  afterEach(() => {
    delete document.documentElement.dataset.look;
    localStorage.clear();
  });

  it("starts dark, switches to light and back, and remembers the choice", async () => {
    const user = userEvent.setup();
    render(<Home />);
    await user.click(screen.getByRole("button", { name: "Switch to light mode" }));
    expect(look()).toBe("paper");
    expect(localStorage.getItem("look")).toBe("paper");
    await user.click(screen.getByRole("button", { name: "Switch to dark mode" }));
    expect(look()).toBe("ink");
    expect(localStorage.getItem("look")).toBe("ink");
  });

  it("opens light for a visitor who chose light before", () => {
    document.documentElement.dataset.look = "paper"; // the layout's script sets it before the first paint
    render(<Home />);
    expect(screen.getByRole("button", { name: "Switch to dark mode" })).toBeInTheDocument();
  });

  it("still switches when the browser blocks storage", async () => {
    const user = userEvent.setup();
    const blocked = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    try {
      render(<Home />);
      await user.click(screen.getByRole("button", { name: "Switch to light mode" }));
      expect(look()).toBe("paper");
    } finally {
      blocked.mockRestore();
    }
  });
});
