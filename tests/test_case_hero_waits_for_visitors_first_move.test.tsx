import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { projects } from "@/content/projects";

// WebGL can't run in jsdom: the stubs report ready the way the real canvases do once created.
vi.mock("@/components/case/three/BuildingShowcase", () => ({
  default: ({ onReady }: { onReady?: () => void }) => {
    queueMicrotask(() => onReady?.());
    return <div data-testid="building-showcase" />;
  },
}));
vi.mock("@/components/case/three/LiquidMetal", () => ({
  default: ({ onReady }: { onReady?: () => void }) => {
    queueMicrotask(() => onReady?.());
    return <div data-testid="liquid-metal" />;
  },
}));
vi.mock("@/components/case/three/SwingFigure", () => ({
  default: ({ onReady }: { onReady?: () => void }) => {
    queueMicrotask(() => onReady?.());
    return <div data-testid="swing-figure" />;
  },
}));
vi.mock("@/components/case/three/NetworkGraph", () => ({
  default: ({ onReady }: { onReady?: () => void }) => {
    queueMicrotask(() => onReady?.());
    return <div data-testid="network-graph" />;
  },
}));
vi.mock("@/lib/analytics", () => ({ track: vi.fn() }));

let ShowcaseCase: typeof import("@/components/case/ShowcaseCase").ShowcaseCase;
let ProLinkCase: typeof import("@/components/case/ProLinkCase").ProLinkCase;
let FactoryCase: typeof import("@/components/case/FactoryCase").FactoryCase;
const project = (id: string) => projects.find((p) => p.id === id)!;
const stills = (container: HTMLElement) => [...container.querySelectorAll("img")].map((i) => i.getAttribute("src"));

describe("a case study's hero", () => {
  // The first-move flag lives for the page's life (module state), so each test loads a fresh page.
  beforeEach(async () => {
    vi.resetModules();
    ({ ShowcaseCase } = await import("@/components/case/ShowcaseCase"));
    ({ ProLinkCase } = await import("@/components/case/ProLinkCase"));
    ({ FactoryCase } = await import("@/components/case/FactoryCase"));
  });

  it("shows a still of the project's building until the visitor's first move, then the live one", async () => {
    const { container } = render(<ShowcaseCase project={project("jepa")} />);
    expect(screen.queryByTestId("building-showcase")).not.toBeInTheDocument();
    expect(stills(container)).toContain("/case/jepa-building.webp");
    const still = container.querySelector('img[src="/case/jepa-building.webp"]')!.closest("picture, div")!;
    expect(still).not.toHaveClass("gone");

    act(() => void window.dispatchEvent(new Event("touchstart")));
    expect(await screen.findByTestId("building-showcase")).toBeInTheDocument();
    await vi.waitFor(() => expect(still).toHaveClass("gone"));
  });

  it("holds the patent's liquid metal back too, behind a still of it", async () => {
    const { container } = render(<ShowcaseCase project={project("patent")} />);
    expect(screen.queryByTestId("liquid-metal")).not.toBeInTheDocument();
    expect(stills(container)).toContain("/case/patent-shader-desktop.webp");

    act(() => void window.dispatchEvent(new Event("scroll")));
    expect(await screen.findByTestId("liquid-metal")).toBeInTheDocument();
  });

  it("holds Pro-Link AI's swing figure back behind a still of it", async () => {
    const { container } = render(<ProLinkCase project={project("prolink")} />);
    expect(screen.queryByTestId("swing-figure")).not.toBeInTheDocument();
    expect(stills(container)).toContain("/case/prolink-figure-desktop.webp");
    const still = container.querySelector('img[src="/case/prolink-figure-desktop.webp"]')!.closest("picture")!;
    expect(still.querySelector("source")?.getAttribute("srcset")).toBe("/case/prolink-figure-phone.webp");

    act(() => void window.dispatchEvent(new Event("pointerdown")));
    expect(await screen.findByTestId("swing-figure")).toBeInTheDocument();
    await vi.waitFor(() => expect(still).toHaveClass("gone"));
  });

  it("holds the AI Build Factory's network graph back behind a still of it", async () => {
    const { container } = render(<FactoryCase project={project("factory")} />);
    expect(screen.queryByTestId("network-graph")).not.toBeInTheDocument();
    expect(stills(container)).toContain("/case/factory-graph-desktop.webp");
    const still = container.querySelector('img[src="/case/factory-graph-desktop.webp"]')!.closest("picture")!;

    act(() => void window.dispatchEvent(new Event("keydown")));
    expect(await screen.findByTestId("network-graph")).toBeInTheDocument();
    await vi.waitFor(() => expect(still).toHaveClass("gone"));
  });

  it("shows the AI Build Factory's finished run until the visitor's first move, then replays it", () => {
    vi.useFakeTimers();
    try {
      render(<FactoryCase project={project("factory")} />);
      const run = screen.getByRole("figure", { name: /ticket's run/ });
      const stage = () => screen.getByRole("list", { name: "The first version's pipeline" }).querySelector('[aria-current="step"]')?.textContent;
      expect(run).toHaveTextContent("draft PR opened for review");
      expect(stage()).toBe("Draft PR");

      // Nothing replays while the page loads: no re-render until the visitor moves.
      act(() => void vi.advanceTimersByTime(5000));
      expect(run).toHaveTextContent("draft PR opened for review");

      act(() => void window.dispatchEvent(new Event("pointermove")));
      act(() => void vi.advanceTimersByTime(700));
      expect(run).not.toHaveTextContent("draft PR opened for review");
      expect(run).toHaveTextContent("$ factory run --next");
    } finally {
      vi.useRealTimers();
    }
  });
});
