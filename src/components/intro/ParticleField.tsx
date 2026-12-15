"use client";

import { useEffect, useRef } from "react";
import { COUNT, createParticles, project, step, wordScale } from "./particles";

// The particle title (direction B, ADR 0002), drawn on a 2D canvas: particles fly in from depth,
// form the word, hold, then burst outward. The physics is in ./particles. It used to be three.js,
// which every case study then loaded on arrival just for this; a 2D canvas draws 6000 points easily.
// The overlay around it is ParticleIntro, which the tests reach.

export { ASSEMBLE, HOLD } from "./particles";

/** Filled pixels of `word` as x, y pairs, normalized to width 1 and centred; the font shrinks to fit long words. */
function sampleWord(word: string, family: string): Float32Array {
  const c = document.createElement("canvas");
  c.width = 1600;
  c.height = 360;
  // Read back on the CPU: one getImageData of 1600x360 from a GPU canvas is a slow copy.
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return new Float32Array(0);
  (ctx as CanvasRenderingContext2D & { fontStretch?: string }).fontStretch = "expanded";
  let size = 240;
  ctx.font = `900 ${size}px ${family}`;
  const measured = ctx.measureText(word).width;
  if (measured > c.width - 60) {
    size = Math.floor((size * (c.width - 60)) / measured);
    ctx.font = `900 ${size}px ${family}`;
  }
  ctx.textBaseline = "middle";
  const w = ctx.measureText(word).width;
  ctx.fillText(word, (c.width - w) / 2, c.height / 2);
  const data = ctx.getImageData(0, 0, c.width, c.height).data;
  const pts: number[] = [];
  for (let y = 0; y < c.height; y += 4)
    for (let x = 0; x < c.width; x += 4)
      if (data[(y * c.width + x) * 4 + 3] > 128) pts.push((x - c.width / 2) / w, -(y - c.height / 2) / w);
  return new Float32Array(pts);
}

export default function ParticleField({ word, color, onBurst }: { word: string; color: string; onBurst: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const burstCb = useRef(onBurst);
  burstCb.current = onBurst;

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return; // no canvas (old browser, tests): ParticleIntro's safety timer ends the intro
    let alive = true;
    let frame = 0;
    // The camera drifts with the pointer, as the 3D one did: up to 0.6 across, 0.3 up and down.
    const pointer = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove);

    // Wait for Archivo only, not document.fonts.ready: that waits for every font on the page, and on
    // the AI Build Factory its late fonts put this sampling inside React's hydration task (SOF-400).
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-archivo").trim() || "sans-serif";
    document.fonts.load(`900 240px ${family}`).then(() => {
      if (!alive) return;
      const points = sampleWord(word, family);
      if (!points.length) return;
      const p = createParticles(points, COUNT);
      let last = performance.now();

      const draw = (now: number) => {
        if (!alive) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const width = Math.round(el.clientWidth * dpr);
        const height = Math.round(el.clientHeight * dpr);
        if (el.width !== width || el.height !== height) {
          el.width = width;
          el.height = height;
        }
        if (step(p, (now - last) / 1000, wordScale(width, height))) burstCb.current();
        last = now;

        const view = { width, height, camX: pointer.x * 0.6, camY: pointer.y * 0.3 };
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = color;
        for (let i = 0; i < COUNT; i++) {
          const at = project(p.pos[i * 3], p.pos[i * 3 + 1], p.pos[i * 3 + 2], view);
          if (at) ctx.fillRect(at.x - at.size / 2, at.y - at.size / 2, at.size, at.size);
        }
        frame = requestAnimationFrame(draw);
      };
      frame = requestAnimationFrame(draw);
    });

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, [word, color]);

  return <canvas ref={canvas} style={{ display: "block", width: "100%", height: "100%" }} />;
}
