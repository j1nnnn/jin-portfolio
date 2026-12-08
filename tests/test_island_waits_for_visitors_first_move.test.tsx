import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

let IslandHome: typeof import("@/components/island/IslandHome").IslandHome;

// The WebGL island can't run in jsdom: the stub reports ready the way the real canvas does once created.
vi.mock("@/components/island/IslandScene", () => ({
  default: ({ onReady }: { onReady?: () => void }) => {
    queueMicrotask(() => onReady?.());
    return <div data-testid="island-scene" />;
  },
}));
vi.mock("@/lib/analytics", () => ({ track: vi.fn() }));

const still = (container: HTMLElement) => container.querySelector("picture");

describe("the island on the home page", () => {
  // The first-move flag lives for the page's life (module state), so each test loads a fresh page.
  beforeEach(async () => {
    vi.resetModules();
    ({ IslandHome } = await import("@/components/island/IslandHome"));
  });

  it("starts live when the visitor came back to a project (Back to the island)", async () => {
    render(<IslandHome initialFocus="sweep" />);
    expect(await screen.findByTestId("island-scene")).toBeInTheDocument();
  });

  it("shows a still of the island until the visitor's first move, then the live island replaces it", async () => {
    const { container } = render(<IslandHome />);
    expect(screen.queryByTestId("island-scene")).not.toBeInTheDocument();
    expect(still(container)?.querySelector("img")?.getAttribute("src")).toMatch(/island-desktop\.webp$/);
    expect(still(container)?.querySelector("source")?.getAttribute("srcset")).toMatch(/island-phone\.webp$/);
    expect(still(container)).not.toHaveClass("gone");

    act(() => void window.dispatchEvent(new Event("pointermove")));
    expect(await screen.findByTestId("island-scene")).toBeInTheDocument();
    await vi.waitFor(() => expect(still(container)).toHaveClass("gone"));
  });
});
