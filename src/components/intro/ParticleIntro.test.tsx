import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ParticleIntro } from "./ParticleIntro";

vi.mock("./ParticleField", () => ({ default: () => <div data-testid="particle-field" /> }));

const setReadyState = (state: DocumentReadyState) =>
  Object.defineProperty(document, "readyState", { configurable: true, get: () => state });

describe("the particle intro", () => {
  afterEach(() => setReadyState("complete"));

  // Starting the particles while the page loads put their start-up inside React's hydration, which Lighthouse
  // charged to the AI Build Factory's largest paint (SOF-400). The overlay shows at once; the particles wait.
  it("starts the particles once the page has loaded, not while it loads", async () => {
    setReadyState("loading");
    render(<ParticleIntro word="FACTORY" bg="#000" color="#fff" onDone={() => {}} />);

    await act(() => new Promise((r) => setTimeout(r, 50)));
    expect(screen.getByRole("button", { name: "Skip intro" })).toBeInTheDocument();
    expect(screen.queryByTestId("particle-field")).not.toBeInTheDocument();

    setReadyState("complete");
    act(() => void window.dispatchEvent(new Event("load")));
    expect(await screen.findByTestId("particle-field")).toBeInTheDocument();
  });

  it("starts the particles at once when the page has already loaded", async () => {
    render(<ParticleIntro word="FACTORY" bg="#000" color="#fff" onDone={() => {}} />);
    expect(await screen.findByTestId("particle-field")).toBeInTheDocument();
  });
});
