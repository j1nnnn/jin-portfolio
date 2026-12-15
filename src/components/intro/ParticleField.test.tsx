import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ParticleField from "./ParticleField";

// jsdom has no canvas and no font loading: fake both, and watch when the intro starts drawing.
const fakeContext = () =>
  ({
    font: "",
    textBaseline: "",
    fillStyle: "",
    measureText: () => ({ width: 400 }),
    fillText: () => {},
    clearRect: () => {},
    fillRect: () => {},
    // One opaque pixel in the middle, so the word has points to sample.
    getImageData: (_x: number, _y: number, w: number, h: number) => {
      const data = new Uint8ClampedArray(w * h * 4);
      data[(Math.floor(h / 2) * w + Math.floor(w / 2)) * 4 + 3] = 255;
      return { data };
    },
  }) as unknown as CanvasRenderingContext2D;

const never = new Promise<never>(() => {});

describe("the particle intro", () => {
  let raf: ReturnType<typeof vi.fn>;
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => fakeContext());
    raf = vi.fn(() => 1);
    vi.stubGlobal("requestAnimationFrame", raf);
    document.documentElement.style.setProperty("--font-archivo", '"archivo", "archivo Fallback"');
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    document.documentElement.style.removeProperty("--font-archivo");
  });

  // The AI Build Factory's own fonts load late. Waiting for every font put the intro's word sampling inside
  // React's hydration task there, the page's one long task (SOF-400). The intro needs only Archivo.
  it("starts drawing once Archivo is ready, without waiting for the page's other fonts", async () => {
    const load = vi.fn(() => Promise.resolve([]));
    Object.defineProperty(document, "fonts", { configurable: true, value: { ready: never, load } });

    render(<ParticleField word="FACTORY" color="#fff" onBurst={() => {}} />);

    await vi.waitFor(() => expect(raf).toHaveBeenCalled());
    expect(load).toHaveBeenCalledWith(expect.stringMatching(/^900 .*archivo/));
  });
});
