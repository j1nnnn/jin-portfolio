import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { projects } from "@/content/projects";
import { track } from "@/lib/analytics";
import { askForCalmVersion, setReducedMotion } from "@/test/setup";
import Page from "./[slug]/page";

// Boundaries faked for Seam A: the analytics client, and WebGL can't run in jsdom, so each 3D canvas is a stub.
vi.mock("next/navigation", () => ({ notFound: vi.fn() }));
vi.mock("@/lib/analytics", () => ({ track: vi.fn() }));
vi.mock("@/components/case/three/SwingFigure", () => ({ default: () => <div data-testid="swing-figure" /> }));
vi.mock("@/components/helm/LiveCrew", () => ({ default: ({ step }: { step: number }) => <div data-testid="crew" data-step={step} /> }));
vi.mock("@/components/case/three/BuildingShowcase", () => ({ default: () => <div data-testid="building-showcase" /> }));
vi.mock("@/components/case/three/LiquidMetal", () => ({ default: () => <div data-testid="liquid-metal" /> }));
vi.mock("@/components/intro/ParticleField", () => ({ default: () => <div data-testid="particle-field" /> }));

const OLD_NAMES = /JEPA|Security Sweep|Human In Tech Agent/;

async function visit(slug: string) {
  render(await Page({ params: Promise.resolve({ slug }) }));
}

describe("case study page", () => {
  it("tells the visitor what the project is and what Jin built", async () => {
    await visit("software-factory");
    expect(screen.getByRole("heading", { level: 1, name: "AI Build Factory" })).toBeInTheDocument();
    expect(screen.getByText("Personal, 2026 to present")).toBeInTheDocument();

    const built = screen.getByRole("region", { name: "What I built" });
    expect(within(built).getByText("Packaged to run in Docker Sandboxes, where one command starts all 12 agents.")).toBeInTheDocument();

    const numbers = screen.getByRole("region", { name: "By the numbers" });
    expect(within(numbers).getByText("16 of 16")).toBeInTheDocument();
    expect(within(numbers).getByText("isolation checks passed")).toBeInTheDocument();

    expect(within(screen.getByRole("region", { name: "Stack" })).getByText("Docker Sandboxes")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "← Back home" })).toHaveAttribute("href", "/#work");
  });

  it("offers no link to a private project's code", async () => {
    await visit("jepa");
    expect(screen.queryByRole("link", { name: /github/i })).not.toBeInTheDocument();
  });

  it.each(projects.map((p) => p.slug))("shows the work on /work/%s and leaves its code out of it", async (slug) => {
    await visit(slug);
    expect(document.body).not.toHaveTextContent(/interview|private repository/i);
  });

  it("links the patent to its public record", async () => {
    await visit("patent");
    const record = screen.getByRole("link", { name: "Read the public patent record" });
    expect(record).toHaveAttribute("href", "https://patents.google.com/patent/US12470530B2/en");
    expect(record).toHaveAttribute("target", "_blank");
    expect(record).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("leads the visitor on to the next project, wrapping round after the last", async () => {
    await visit("patent");
    const next = screen.getByRole("navigation", { name: "Next project" });
    expect(within(next).getByRole("link", { name: "AI Build Factory" })).toHaveAttribute("href", "/work/software-factory");
  });

  it("offers the previous project, wrapping round from the first to the last", async () => {
    await visit("software-factory");
    const previous = screen.getByRole("navigation", { name: "Previous project" });
    expect(within(previous).getByRole("link", { name: "Patent US 12,470,530 B2" })).toHaveAttribute("href", "/work/patent");
  });

  it("offers the project before this one as the previous project", async () => {
    await visit("jepa");
    const previous = screen.getByRole("navigation", { name: "Previous project" });
    expect(within(previous).getByRole("link", { name: "AI Build Factory" })).toHaveAttribute("href", "/work/software-factory");
  });

  it.each([
    "pro-link-ai",
    "software-factory",
    "jepa",
    "human-in-tech-agent",
    "security-sweep",
    "fantasy-forecast",
    "citi-bike-forecasting",
    "claude-api-agent",
    "patent",
  ])(
    "lets a visitor who has just read %s reach Jin before moving on",
    async (slug) => {
      const user = userEvent.setup(); // installs a clipboard stub
      await visit(slug);
      const contact = screen.getByRole("region", { name: "Contact" });
      // At the end of the case study, before the way on to the next project.
      const next = screen.getByRole("navigation", { name: "Next project" });
      expect(contact.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

      const email = within(contact).getByRole("link", { name: "Email" });
      expect(email).toHaveAttribute("href", "mailto:devj49i@outlook.com");
      const services = within(contact).getByRole("link", { name: "What I can build for you" });
      expect(services).toHaveAttribute("href", "/#services");
      expect(within(contact).queryByRole("link", { name: "Book a call" })).not.toBeInTheDocument();

      for (const link of [email, services]) {
        link.addEventListener("click", (e) => e.preventDefault()); // jsdom can't navigate
        await user.click(link);
      }
      await user.click(within(contact).getByRole("button", { name: "Copy email address" }));
      expect(await navigator.clipboard.readText()).toBe("devj49i@outlook.com");
      expect(within(contact).getByRole("status")).toHaveTextContent("Email address copied");
      expect(vi.mocked(track).mock.calls).toEqual([["email"], ["services"], ["copy_email"]]);
    },
  );
});

describe("the names on Jin's résumé", () => {
  // The old addresses keep working (2026-12-15); only what a visitor reads changed.
  it.each([
    ["software-factory", "AI Build Factory"],
    ["jepa", "Builder's Helm"],
    ["human-in-tech-agent", "Human In Tech"],
    ["security-sweep", "Defense Force"],
  ])("opens /work/%s under the name %s", async (slug, name) => {
    await visit(slug);
    expect(screen.getByRole("heading", { level: 1, name })).toBeInTheDocument();
  });

  it.each(projects.map((p) => p.slug))("shows no old name on /work/%s", async (slug) => {
    await visit(slug);
    expect(document.body.textContent).not.toMatch(OLD_NAMES);
  });

  it("mentions Software Factory only as the first version of the AI Build Factory", async () => {
    const { otherProjects, experience, about } = await import("@/content/personal");
    const strings: string[] = [];
    JSON.stringify([projects, otherProjects, experience, about], (_, v) => {
      if (typeof v === "string") strings.push(v);
      return v;
    });
    const mentions = strings.filter((t) => t.includes("Software Factory"));
    expect(mentions.length).toBeGreaterThan(0);
    for (const t of mentions) expect(t).toMatch(/first version/i);
  });
});

describe("what each renamed project says", () => {
  it("shows why Jin built Defense Force before anything else, with the breach linked", async () => {
    await visit("security-sweep");
    const why = screen.getByRole("region", { name: "Why I built it" });
    expect(why).toHaveTextContent(
      "Security worried me from the first agents I built. Then came agent swarms, the Hugging Face breach in July 2026 and other attacks. Building software has become easy, so I think security is now the biggest concern.",
    );
    const link = within(why).getByRole("link", { name: "Hugging Face breach" });
    expect(link).toHaveAttribute("href", "https://huggingface.co/blog/security-incident-july-2026");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    const numbers = screen.getByRole("region", { name: "By the numbers" });
    expect(why.compareDocumentPosition(numbers) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("gives a reason only on Defense Force", async () => {
    await visit("jepa");
    expect(screen.queryByRole("region", { name: "Why I built it" })).not.toBeInTheDocument();
  });

  it("credits the setup the AI Build Factory was adapted from", async () => {
    await visit("software-factory");
    const built = screen.getByRole("region", { name: "What I built" });
    expect(within(built).getByText("Adapted from another engineer's setup on OpenRig, an open-source framework.")).toBeInTheDocument();
  });

  it("tells the visitor which part of Builder's Helm does what", async () => {
    await visit("jepa");
    const built = screen.getByRole("region", { name: "What I built" });
    expect(within(built).getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "3D builder",
      "Learning tool",
      "Planner",
    ]);
    expect(within(built).getByRole("list", { name: "Planner" })).toHaveTextContent("checks in through GitHub issues");
  });

  it("labels where Builder's Helm is going as a goal, not as built", async () => {
    await visit("jepa");
    const goal = screen.getByRole("region", { name: "The goal" });
    expect(goal).toHaveTextContent("Not built yet");
    expect(goal).toHaveTextContent("The Helm runs on Claude today.");
  });
});

describe("the navigation bar", () => {
  it.each([
    "pro-link-ai",
    "software-factory",
    "jepa",
    "human-in-tech-agent",
    "security-sweep",
    "fantasy-forecast",
    "citi-bike-forecasting",
    "claude-api-agent",
    "patent",
  ])(
    "takes a visitor on %s back to any of the home page's sections",
    async (slug) => {
      await visit(slug);
      const bar = screen.getByRole("navigation", { name: "Site" });
      // The list of sections: a page in the blueprint look has Jin's name in its bar too.
      expect(within(within(bar).getByRole("list")).getAllByRole("link").map((a) => [a.textContent, a.getAttribute("href")])).toEqual([
        ["Work", "/#work"],
        ["Experience", "/#experience"],
        ["Skills", "/#skills"],
        ["About", "/#about"],
        ["Services", "/#services"],
        ["Contact", "/#contact"],
      ]);
      expect(within(bar).getByRole("button", { name: "Menu" })).toHaveAttribute("aria-expanded", "false");
    },
  );
});

describe("particle intro", () => {
  it("opens a case study with the project's title intro, which the visitor can skip", async () => {
    const user = userEvent.setup();
    await visit("pro-link-ai");
    await user.click(screen.getByRole("button", { name: "Skip intro" }));
    expect(screen.queryByRole("button", { name: "Skip intro" })).not.toBeInTheDocument();
  });

  it("lets a keyboard visitor skip the intro with Escape", async () => {
    const user = userEvent.setup();
    await visit("pro-link-ai");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("button", { name: "Skip intro" })).not.toBeInTheDocument();
  });

  it("never traps the visitor: the intro ends on its own even if the particles never play", async () => {
    vi.useFakeTimers();
    try {
      await visit("pro-link-ai");
      expect(screen.getByRole("button", { name: "Skip intro" })).toBeInTheDocument();
      await act(() => vi.advanceTimersByTimeAsync(5000));
      expect(screen.queryByRole("button", { name: "Skip intro" })).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("plays the intro even when the visitor's OS asks for reduced motion (ADR 0003)", async () => {
    setReducedMotion(true);
    await visit("pro-link-ai");
    expect(screen.getByRole("button", { name: "Skip intro" })).toBeInTheDocument();
  });

  it("goes straight to the page for a visitor who asks for the calm version", async () => {
    askForCalmVersion();
    await visit("pro-link-ai");
    expect(screen.queryByRole("button", { name: "Skip intro" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Pro-Link AI" })).toBeInTheDocument();
  });
});

describe("screenshot slots", () => {
  it.each([
    ["pro-link-ai", "The live swing view, with the pose overlay and fault markers"],
    ["software-factory", "The first version, Software Factory: a worker's draft pull request, with its verify and secret-scan results"],
    ["jepa", "The 3D map of a project"],
    ["jepa", "An interactive lesson in its lab"],
    ["jepa", "The lesson library"],
    ["security-sweep", "The command hub, with the fleet at sea (made-up findings)"],
  ])("shows the visitor what screens are coming on %s", async (slug, caption) => {
    await visit(slug);
    const screens = screen.getByRole("region", { name: "Screens" });
    expect(within(screens).getByText(caption)).toBeInTheDocument();
    expect(within(screens).getAllByText("Screenshot coming soon").length).toBeGreaterThan(0);
  });

  it.each(["human-in-tech-agent", "fantasy-forecast", "citi-bike-forecasting", "claude-api-agent", "patent"])("shows no slots on %s", async (slug) => {
    await visit(slug);
    expect(screen.queryByRole("region", { name: "Screens" })).not.toBeInTheDocument();
  });

  it("shows a shot's image once it has one, with its caption as the alt text", async () => {
    const { byId } = await import("@/content/projects");
    const jepa = byId("jepa");
    const original = jepa.shots;
    jepa.shots = [{ caption: "The 3D map of a project", image: "/shots/helm-map.png" }];
    try {
      await visit("jepa");
      const screens = screen.getByRole("region", { name: "Screens" });
      expect(within(screens).getByRole("img", { name: "The 3D map of a project" })).toHaveAttribute(
        "src",
        "/shots/helm-map.png", // a file in public/, served under the site's base path ("" at the root)
      );
      expect(within(screens).queryByText("Screenshot coming soon")).not.toBeInTheDocument();
    } finally {
      jepa.shots = original;
    }
  });
});

describe("Pro-Link AI case study", () => {
  /** jsdom has no layout: place the scroll track as the browser would, then scroll. */
  function scrollTrackTo(track: HTMLElement, progress: number) {
    const height = 4000;
    const top = -progress * (height - window.innerHeight);
    track.getBoundingClientRect = () => ({ top, height, bottom: top + height, left: 0, right: 0, width: 0, x: 0, y: top, toJSON: () => ({}) });
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });
  }

  it("walks the visitor through how it works, one chapter per swing phase, as they scroll", async () => {
    await visit("pro-link-ai");
    const track = screen.getByRole("region", { name: "How Pro-Link AI works" });
    expect(within(track).getByRole("heading", { level: 2, name: "It sees the swing" })).toBeInTheDocument();
    expect(within(track).getByText("Address · 1 of 4")).toBeInTheDocument();

    scrollTrackTo(track, 0.7);
    expect(within(track).getByRole("heading", { level: 2, name: "It compares you to the pros" })).toBeInTheDocument();
    expect(within(track).getByText("Impact · 3 of 4")).toBeInTheDocument();
  });

  it("shows every chapter at once to a visitor who asks for the calm version", async () => {
    askForCalmVersion();
    await visit("pro-link-ai");
    const track = screen.getByRole("region", { name: "How Pro-Link AI works" });
    const chapters = within(track).getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
    expect(chapters).toEqual(["It sees the swing", "It finds the faults", "It compares you to the pros", "It coaches in two languages"]);
    expect(within(track).queryByText("Scroll to swing")).not.toBeInTheDocument();
  });
});

describe("AI Build Factory case study", () => {
  it("shows each team, then the wall, then Jin's approval, as the visitor scrolls the crew open", async () => {
    await visit("software-factory");
    act(() => void window.dispatchEvent(new Event("pointermove")));
    const machine = await screen.findByTestId("crew");
    // jsdom has no layout: the region is 11 screens tall, and `progress` of the way past.
    const vh = window.innerHeight, scrollable = 10 * vh;
    const crew = screen.getByRole("region", { name: "The crew" });
    const scrollTo = (progress: number) => {
      vi.spyOn(crew, "getBoundingClientRect").mockReturnValue({ top: -progress * scrollable, height: scrollable + vh } as DOMRect);
      act(() => void window.dispatchEvent(new Event("scroll")));
    };
    const shown = () => [...crew.querySelectorAll("[data-on] h2")].map((h) => h.textContent);

    scrollTo(0);
    expect(shown()).toEqual(["Twelve agents, six jobs"]);
    const seen: string[] = [];
    for (let p = 0.12; p <= 1; p += 0.02) {
      scrollTo(p);
      const [name, ...more] = shown();
      expect(more).toEqual([]);
      if (seen.at(-1) !== name) seen.push(name!);
      expect(machine).toHaveAttribute("data-step", String(seen.length - 1)); // the words and the 3D agree
    }
    expect(seen).toEqual(["Lead", "Plan", "Build", "Review", "Ship", "Improve", "The wall", "My approval"]);
  });

  it("gives each of the 12 agents one cylinder and one job", async () => {
    const { CREW } = await import("@/components/helm/crew");
    const teams = CREW.filter((c) => c.agents);
    const cylinders = teams.flatMap((c) => c.agents!.map((_, i) => c.first! + i)).sort((a, b) => a - b);
    expect(cylinders).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    for (const c of teams) expect(c.count).toBe(`${c.agents!.length} ${c.agents!.length === 1 ? "agent" : "agents"}`);
  });

  it("opens straight on the crew, with no particle intro in front of it", async () => {
    await visit("software-factory");
    expect(screen.queryByRole("button", { name: "Skip intro" })).not.toBeInTheDocument();
  });

  it("lets a visitor on a phone open the bar's menu, and close it with Escape", async () => {
    const user = userEvent.setup();
    await visit("software-factory");
    const menu = screen.getByRole("button", { name: "Menu" });
    await user.click(menu);
    expect(menu).toHaveAttribute("aria-expanded", "true");
    await user.tab();
    await user.keyboard("{Escape}");
    expect(menu).toHaveAttribute("aria-expanded", "false");
    expect(menu).toHaveFocus();
  });

  it("replays one ticket's run in a console while the pipeline marks its current stage", async () => {
    vi.useFakeTimers();
    try {
      await visit("software-factory");
      const console_ = screen.getByRole("figure", { name: "Replay of one ticket's run through the first version, Software Factory (illustrative)" });
      const rail = screen.getByRole("list", { name: "The first version's pipeline" });
      expect(within(rail).getAllByRole("listitem").map((li) => li.textContent)).toEqual([
        "Ticket", "Triage", "Sandbox", "Worker", "Verify", "Secret scan", "Draft PR",
      ]);

      await act(() => vi.advanceTimersByTimeAsync(650 * 3));
      expect(console_).toHaveTextContent("triage: schema-constrained LLM judges");
      expect(console_).not.toHaveTextContent("draft PR opened for review");
      expect(within(rail).getByText("Triage").closest("li")).toHaveAttribute("aria-current", "step");

      await act(() => vi.advanceTimersByTimeAsync(650 * 9));
      expect(console_).toHaveTextContent("draft PR opened for review");
      expect(within(rail).getByText("Draft PR").closest("li")).toHaveAttribute("aria-current", "step");
    } finally {
      vi.useRealTimers();
    }
  });

  it("shows the whole run at once to a visitor who asks for the calm version", async () => {
    askForCalmVersion();
    await visit("software-factory");
    const console_ = screen.getByRole("figure", { name: "Replay of one ticket's run through the first version, Software Factory (illustrative)" });
    expect(console_).toHaveTextContent("pulled the next ticket from Linear");
    expect(console_).toHaveTextContent("cost and latency logged to the SQLite ledger");
  });
});

describe("showcase case studies", () => {
  it("calls Jin's share of the co-invented patent his part, not the whole", async () => {
    await visit("patent");
    const part = screen.getByRole("region", { name: "My part" });
    expect(within(part).getByText("Engineered the solution.")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "What I built" })).not.toBeInTheDocument();
  });

  it("draws the agent's loop, in a diagram a screen reader can read", async () => {
    await visit("claude-api-agent");
    const loop = screen.getByRole("region", { name: "How the agent works" });
    expect(within(loop).getByRole("img", { name: /generates a test, validates it and self-heals it/ })).toBeInTheDocument();
  });
});
