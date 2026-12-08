import { describe, expect, it } from "vitest";
import { ASSEMBLE, HOLD, createParticles, project, step } from "./particles";

/** Same numbers every run. */
const seeded = (seed = 1) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

// Two target points: the word's left and right ends.
const target = new Float32Array([-0.5, 0, 0.5, 0]);
const FRAME = 1 / 60;
const run = (p: ReturnType<typeof createParticles>, seconds: number, scale = 10) => {
  let bursts = 0;
  for (let i = 0; i < Math.round(seconds / FRAME); i++) if (step(p, FRAME, scale)) bursts++;
  return bursts;
};

describe("the particle title", () => {
  it("starts scattered, far behind the word", () => {
    const p = createParticles(target, 4, seeded());
    for (let i = 0; i < 4; i++) expect(p.pos[i * 3 + 2]).toBeLessThanOrEqual(-10);
  });

  it("forms the word: every particle sits on its target by the end of the hold", () => {
    const p = createParticles(target, 4, seeded());
    expect(run(p, ASSEMBLE + HOLD - 0.05)).toBe(0);
    for (let i = 0; i < 4; i++) {
      const t = i % 2; // particle i aims at target i % 2
      expect(p.pos[i * 3]).toBeCloseTo(target[t * 2] * 10, 0);
      expect(p.pos[i * 3 + 1]).toBeCloseTo(0, 0);
      expect(p.pos[i * 3 + 2]).toBeCloseTo(0, 0);
    }
  });

  it("bursts once, after the hold, flying out toward the camera", () => {
    const p = createParticles(target, 4, seeded());
    expect(run(p, ASSEMBLE + HOLD + 0.1)).toBe(1);
    const z = Array.from({ length: 4 }, (_, i) => p.pos[i * 3 + 2]);
    expect(run(p, 1)).toBe(0); // never twice
    for (let i = 0; i < 4; i++) expect(p.pos[i * 3 + 2]).toBeGreaterThan(z[i]);
  });

  it("projects like the old 3D camera: the centre to the middle, nearer is bigger, behind the camera hidden", () => {
    const view = { width: 800, height: 600, camX: 0, camY: 0 };
    const centre = project(0, 0, 0, view)!;
    expect(centre.x).toBeCloseTo(400);
    expect(centre.y).toBeCloseTo(300);
    expect(project(0, 0, 5, view)!.size).toBeGreaterThan(centre.size);
    expect(project(1, 0, 0, view)!.x).toBeGreaterThan(400); // +x is right
    expect(project(0, 1, 0, view)!.y).toBeLessThan(300); // +y is up
    expect(project(0, 0, 10, view)).toBeNull();
  });
});
