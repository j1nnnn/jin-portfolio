// The particle title's physics and camera (direction B, ADR 0002): particles fly in from depth,
// form the word, hold, then burst outward. Plain numbers, no WebGL: ParticleField draws them on a
// 2D canvas. The numbers are the original three.js version's, so it looks the same.

export const COUNT = 6000;
export const ASSEMBLE = 1.3;
export const HOLD = 0.9;

/** The old camera: at z = 10, looking at the word, 40° vertical field of view. */
const CAMERA_Z = 10;
const HALF_FOV = (20 * Math.PI) / 180;
/** A point's size in world units (three's pointsMaterial size, with size attenuation). */
const POINT_SIZE = 0.06;

export type Particles = {
  pos: Float32Array; // x, y, z per particle
  vel: Float32Array;
  target: Float32Array; // x, y per particle, the word's width normalized to 1
  t: number;
  burst: boolean;
  random: () => number;
};

/**
 * `points` are the word's filled pixels (x, y pairs, width 1, centred). Each particle takes one,
 * spread evenly over the word; they start scattered far behind it.
 */
export function createParticles(points: Float32Array, count = COUNT, random = Math.random): Particles {
  const n = points.length / 2;
  const target = new Float32Array(count * 2);
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const p = (i * 7919) % n;
    target[i * 2] = points[p * 2];
    target[i * 2 + 1] = points[p * 2 + 1];
    pos[i * 3] = (random() - 0.5) * 30;
    pos[i * 3 + 1] = (random() - 0.5) * 18;
    pos[i * 3 + 2] = -10 - random() * 30;
  }
  return { pos, vel: new Float32Array(count * 3), target, t: 0, burst: false, random };
}

/**
 * One frame. `scale` is the word's width in world units. Returns true on the frame the word bursts.
 * Forces are per frame, as in the original, so the motion matches it at 60 fps.
 */
export function step(p: Particles, dt: number, scale: number): boolean {
  const { pos, vel, target, random } = p;
  const count = pos.length / 3;
  p.t += Math.min(dt, 0.05);
  let burstNow = false;
  if (!p.burst && p.t > ASSEMBLE + HOLD) {
    p.burst = burstNow = true;
    for (let i = 0; i < count; i++) {
      const ix = i * 3;
      vel[ix] += pos[ix] * 0.04 + (random() - 0.5) * 0.2;
      vel[ix + 1] += pos[ix + 1] * 0.04 + (random() - 0.5) * 0.2;
      vel[ix + 2] += 0.4 + random() * 0.6;
    }
  }
  const pull = p.burst ? 0 : 0.035;
  const damp = p.burst ? 0.97 : 0.84;
  for (let i = 0; i < count; i++) {
    const ix = i * 3;
    vel[ix] += (target[i * 2] * scale - pos[ix]) * pull;
    vel[ix + 1] += (target[i * 2 + 1] * scale - pos[ix + 1]) * pull;
    vel[ix + 2] += (0 - pos[ix + 2]) * pull;
    vel[ix] *= damp;
    vel[ix + 1] *= damp;
    vel[ix + 2] *= damp;
    pos[ix] += vel[ix];
    pos[ix + 1] += vel[ix + 1];
    pos[ix + 2] += vel[ix + 2];
  }
  return burstNow;
}

export type View = { width: number; height: number; camX: number; camY: number };

/** The word's width in world units for a canvas of this shape (82% of what the camera sees, at most 15). */
export const wordScale = (width: number, height: number) =>
  Math.min(2 * CAMERA_Z * Math.tan(HALF_FOV) * (width / height) * 0.82, 15);

/** Where a point lands on the canvas, and how big it is there; null once it's behind the camera. */
export function project(x: number, y: number, z: number, view: View) {
  const depth = CAMERA_Z - z;
  if (depth <= 0.1) return null;
  const focal = view.height / 2 / Math.tan(HALF_FOV);
  return {
    x: view.width / 2 + ((x - view.camX) * focal) / depth,
    y: view.height / 2 - ((y - view.camY) * focal) / depth,
    size: (POINT_SIZE * view.height) / 2 / depth,
  };
}
