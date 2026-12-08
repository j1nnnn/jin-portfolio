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
vi.mock("@/lib/analytics", () => ({ track: vi.fn() }));

let ShowcaseCase: typeof import("@/components/case/ShowcaseCase").ShowcaseCase;
const project = (id: string) => projects.find((p) => p.id === id)!;
const stills = (container: HTMLElement) => [...container.querySelectorAll("img")].map((i) => i.getAttribute("src"));

describe("a case study's hero", () => {
  // The first-move flag lives for the page's life (module state), so each test loads a fresh page.
  beforeEach(async () => {
    vi.resetModules();
    ({ ShowcaseCase } = await import("@/components/case/ShowcaseCase"));
  });

  it("shows a still of the project's building until the visitor's first move, then the live one", async () => {
    const { container } = render(<ShowcaseCase project={project("jepa")} reduced={false} />);
    expect(screen.queryByTestId("building-showcase")).not.toBeInTheDocument();
    expect(stills(container)).toContain("/case/jepa-building.webp");
    const still = container.querySelector('img[src="/case/jepa-building.webp"]')!.closest("picture, div")!;
    expect(still).not.toHaveClass("gone");

    act(() => void window.dispatchEvent(new Event("touchstart")));
    expect(await screen.findByTestId("building-showcase")).toBeInTheDocument();
    await vi.waitFor(() => expect(still).toHaveClass("gone"));
  });

  it("holds the patent's liquid metal back too, behind a still of it", async () => {
    const { container } = render(<ShowcaseCase project={project("patent")} reduced={false} />);
    expect(screen.queryByTestId("liquid-metal")).not.toBeInTheDocument();
    expect(stills(container)).toContain("/case/patent-shader-desktop.webp");

    act(() => void window.dispatchEvent(new Event("scroll")));
    expect(await screen.findByTestId("liquid-metal")).toBeInTheDocument();
  });
});
