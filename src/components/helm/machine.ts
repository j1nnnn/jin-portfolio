// PROTOTYPE (branch helm-blueprint): the Builder's Helm as one 3D machine, drawn like a blueprint.
// Every piece carries its own centre, a direction to fly apart in and a web node to become, so the GPU
// does the assembling, the taking apart and the turning into software from a few numbers per frame.

import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type PartId = "wheel" | "map" | "crew" | "vault" | "gate" | "keel" | "stand";
export const STACK: PartId[] = ["keel", "gate", "vault", "crew", "map", "wheel"];

export type WebNode = { id: string; label: string; owner: PartId; at: [number, number]; phoneAt?: [number, number]; big?: boolean; minor?: boolean };

/** The web the machine turns into: how one of Jin's projects gets built. x right, y up, both -1 to 1. */
export const NODES: WebNode[] = [
  { id: "helm", label: "Builder's Helm", owner: "wheel", at: [-0.62, 0.6], phoneAt: [-0.35, 0.72], big: true },
  { id: "planner", label: "Planner", owner: "wheel", at: [-0.95, 0.92], phoneAt: [-0.72, 0.95] },
  { id: "learn", label: "Learning tool", owner: "wheel", at: [-0.95, 0.22], phoneAt: [-0.7, 0.46] },
  { id: "builder", label: "3D builder", owner: "map", at: [-0.18, 0.72], phoneAt: [0.28, 0.78] },
  { id: "screens", label: "Screens", owner: "map", at: [0.2, 1], phoneAt: [0.66, 1], minor: true },
  { id: "services", label: "Services", owner: "map", at: [0.4, 0.76], phoneAt: [0.8, 0.82], minor: true },
  { id: "data", label: "Data stores", owner: "map", at: [0.36, 0.5], phoneAt: [0.8, 0.64], minor: true },
  { id: "apis", label: "Outside APIs", owner: "map", at: [0.05, 0.4], phoneAt: [0.4, 0.52], minor: true },
  { id: "ticket", label: "Ticket", owner: "gate", at: [-0.42, -0.12], phoneAt: [-0.4, 0.14] },
  { id: "lead", label: "Lead agent", owner: "crew", at: [0.5, -0.36], phoneAt: [0.28, -0.2], big: true },
  { id: "plan", label: "Plan", owner: "crew", at: [0.19, -0.14], phoneAt: [-0.12, -0.04] },
  { id: "build", label: "Build", owner: "crew", at: [0.6, 0.05], phoneAt: [0.46, 0.08] },
  { id: "review", label: "Review", owner: "crew", at: [0.86, -0.28], phoneAt: [0.74, -0.16] },
  { id: "ship", label: "Ship", owner: "crew", at: [0.68, -0.76], phoneAt: [0.5, -0.48] },
  { id: "improve", label: "Improve", owner: "crew", at: [0.26, -0.68], phoneAt: [-0.08, -0.4] },
  { id: "pr", label: "Pull request", owner: "gate", at: [0.02, -1], phoneAt: [0.1, -0.84] },
  { id: "me", label: "My approval", owner: "gate", at: [-0.58, -0.62], phoneAt: [-0.56, -0.5], big: true },
  { id: "merged", label: "Merged", owner: "gate", at: [-0.96, -0.98], phoneAt: [-0.6, -0.92] },
  { id: "home", label: "Home Repo", owner: "keel", at: [-0.97, -0.32], phoneAt: [-0.78, -0.16] },
];

/**
 * What each opened part is made of: every one is real software, modelled on the part itself.
 * `on` is where it sits on the part; `tag` is where its label goes, from the part's centre, in part widths.
 */
export type Detail = { part: PartId; name: string; note: string; on: [angle: number, r: number, z: number]; tag: [number, number] };
export const DETAILS: Detail[] = [
  { part: "wheel", name: "Planner", note: "a time-blocked day", on: [90, 1.07, 0.1], tag: [-0.85, 1.12] },
  { part: "wheel", name: "Claude", note: "what it runs on today", on: [0, 0, 0.36], tag: [0.35, 1.2] },
  { part: "wheel", name: "Learning tool", note: "lessons with labs", on: [225, 1.07, 0.15], tag: [-0.35, -1.15] },
  { part: "wheel", name: "3D builder", note: "software as a map", on: [315, 1.07, 0.15], tag: [1.0, -0.98] },
  { part: "map", name: "Screens", note: "what people see", on: [90, 1, 0.2], tag: [-0.8, 0.95] },
  { part: "map", name: "Outside APIs", note: "what it plugs into", on: [0, 1, 0.3], tag: [0.75, 1.02] },
  { part: "map", name: "Services", note: "the working parts", on: [180, 1, 0.4], tag: [-0.8, -0.95] },
  { part: "map", name: "Data stores", note: "what it remembers", on: [270, 1, 0.3], tag: [0.75, -0.9] },
  { part: "crew", name: "Lead: 1", note: "gives out all work", on: [90, 1.5, 0.15], tag: [-0.95, 0.95] },
  { part: "crew", name: "Ship: 2", note: "combine, write up", on: [45, 1.5, 0.15], tag: [0.02, 1.16] },
  { part: "crew", name: "Improve: 2", note: "retro, architecture", on: [345, 1.5, 0.15], tag: [0.98, 0.95] },
  { part: "crew", name: "Plan: 2", note: "spec, tickets", on: [135, 1.5, 0.15], tag: [-1.05, -0.78] },
  { part: "crew", name: "Build: 3", note: "test first, then code", on: [210, 1.5, 0.15], tag: [-0.2, -1.08] },
  { part: "crew", name: "Review: 2", note: "never their own work", on: [285, 1.5, 0.15], tag: [0.9, -0.85] },
  { part: "vault", name: "Firewall", note: "no way to my network", on: [120, 0.9, 0.2], tag: [-0.8, 0.98] },
  { part: "vault", name: "No keys", note: "none inside", on: [0, 0.9, 0.2], tag: [0.6, 1.06] },
  { part: "vault", name: "Its own login", note: "a separate Linux user", on: [180, 0.9, 0.2], tag: [-0.65, -0.98] },
  { part: "vault", name: "No merge rights", note: "that stays with me", on: [300, 0.9, 0.2], tag: [0.8, -0.85] },
  { part: "gate", name: "Ticket", note: "approved before work starts", on: [135, 0.95, 0.2], tag: [-0.8, 0.9] },
  { part: "gate", name: "My approval", note: "on every merge", on: [0, 0, 0.25], tag: [0.35, 1.05] },
  { part: "gate", name: "Pull request", note: "the crew's finished work", on: [315, 0.95, 0.2], tag: [0.75, -0.9] },
  { part: "keel", name: "Core kit", note: "guards, handoff, pickup", on: [45, 0.85, 0.35], tag: [0.1, 1.06] },
  { part: "keel", name: "Factory", note: "my first build system", on: [165, 0.95, 0.25], tag: [-0.7, -0.95] },
  { part: "keel", name: "Business", note: "12 skills, off for code", on: [285, 0.95, 0.25], tag: [0.65, -0.95] },
];

/** Directed: the pulses run this way. */
export const EDGES: [string, string][] = [
  ["helm", "planner"], ["helm", "learn"], ["helm", "builder"],
  ["builder", "screens"], ["builder", "services"], ["builder", "data"], ["builder", "apis"],
  ["learn", "ticket"], ["helm", "ticket"], ["me", "ticket"], ["ticket", "lead"],
  ["lead", "plan"], ["lead", "build"], ["lead", "review"], ["lead", "ship"], ["lead", "improve"],
  ["plan", "build"], ["build", "review"], ["review", "ship"],
  ["ship", "pr"], ["pr", "me"], ["me", "merged"],
  ["home", "helm"], ["home", "lead"],
];

export type Look = "ink" | "paper";
const LOOKS: Record<Look, { bg: string; top: string; side: string; dark: string; line: string; accent: string; mint: string }> = {
  ink: { bg: "#1c1b19", top: "#45413a", side: "#302d28", dark: "#211f1c", line: "#f3f1ec", accent: "#e89a5c", mint: "#8fdcb0" },
  paper: { bg: "#f3efe6", top: "#fffdf8", side: "#e8e1d2", dark: "#cfc6b3", line: "#24211c", accent: "#e0763a", mint: "#6fc596" },
};

/** What the page asks of the machine this frame. All 0 to 1 unless noted. */
export type Pose = {
  x: number; y: number; scale: number; // where it sits, in world units
  open: number; // pulled apart into layers, standing on end
  web: number; // pieces have become the web
  built: Record<PartId, number>; // 1 = in place, 0 = scattered and gone
  spin: number; // extra turn, radians
  focus: PartId | null;
  /** Where the focused part comes to, and how big: it slides out of the stack like a drawer. */
  near: { x: number; y: number; scale: number };
};

const TAU = Math.PI * 2;

// ---------- geometry ----------

type Tint = 0 | 1 | 2; // plain, accent, mint

class PartBuilder {
  pos: number[] = []; nor: number[] = []; smooth: number[] = []; centre: number[] = []; dir: number[] = []; seed: number[] = []; tint: number[] = []; target: number[] = [];
  lpos: number[] = []; lcentre: number[] = []; ldir: number[] = []; lseed: number[] = []; ltint: number[] = []; ltarget: number[] = [];
  pieces = 0;
  constructor(private rand: () => number, private targets: () => [number, number, number]) {}

  add(geo: THREE.BufferGeometry, m: THREE.Matrix4 = new THREE.Matrix4(), tint: Tint = 0, edgeAngle = 24) {
    const g = geo.clone().applyMatrix4(m);
    const flat = g.index ? g.toNonIndexed() : g;
    flat.deleteAttribute("uv");
    flat.computeVertexNormals();
    flat.computeBoundingBox();
    const c = flat.boundingBox!.getCenter(new THREE.Vector3());
    // Outward normals averaged over shared corners, so the outline shell has no gaps at hard edges.
    const bare = new THREE.BufferGeometry().setAttribute("position", flat.getAttribute("position"));
    const welded = mergeVertices(bare, 1e-4);
    welded.computeVertexNormals();
    const sm = welded.toNonIndexed().getAttribute("normal");
    const out = new THREE.Vector3(c.x, c.y, c.z * 0.6).normalize();
    const d = new THREE.Vector3(this.rand() - 0.5, this.rand() - 0.5, this.rand() - 0.2).multiplyScalar(1.6).add(out).normalize().multiplyScalar(2.2 + this.rand() * 3.4);
    const s = this.rand();
    const t = this.targets();
    const p = flat.getAttribute("position"), n = flat.getAttribute("normal");
    for (let i = 0; i < p.count; i++) {
      this.pos.push(p.getX(i), p.getY(i), p.getZ(i));
      this.nor.push(n.getX(i), n.getY(i), n.getZ(i));
      this.smooth.push(sm.getX(i), sm.getY(i), sm.getZ(i));
      this.centre.push(c.x, c.y, c.z); this.dir.push(d.x, d.y, d.z); this.seed.push(s); this.tint.push(tint); this.target.push(...t);
    }
    const e = new THREE.EdgesGeometry(welded, edgeAngle).getAttribute("position");
    for (let i = 0; i < e.count; i++) {
      this.lpos.push(e.getX(i), e.getY(i), e.getZ(i));
      this.lcentre.push(c.x, c.y, c.z); this.ldir.push(d.x, d.y, d.z); this.lseed.push(s); this.ltint.push(tint); this.ltarget.push(...t);
    }
    this.pieces++;
  }

  faces() {
    const g = new THREE.BufferGeometry();
    const f = (a: number[], n: number) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute("position", f(this.pos, 3)); g.setAttribute("normal", f(this.nor, 3)); g.setAttribute("aSmooth", f(this.smooth, 3));
    g.setAttribute("aC", f(this.centre, 3)); g.setAttribute("aD", f(this.dir, 3)); g.setAttribute("aS", f(this.seed, 1)); g.setAttribute("aTint", f(this.tint, 1)); g.setAttribute("aT", f(this.target, 3));
    return g;
  }
  lines() {
    const g = new THREE.BufferGeometry();
    const f = (a: number[], n: number) => new THREE.Float32BufferAttribute(a, n);
    g.setAttribute("position", f(this.lpos, 3)); g.setAttribute("aC", f(this.lcentre, 3)); g.setAttribute("aD", f(this.ldir, 3));
    g.setAttribute("aS", f(this.lseed, 1)); g.setAttribute("aTint", f(this.ltint, 1)); g.setAttribute("aT", f(this.ltarget, 3));
    return g;
  }
}

/** A slice of a ring, as a solid: rims, plates, teeth. */
function sector(r0: number, r1: number, a0: number, a1: number, depth: number, steps = 5) {
  const sh = new THREE.Shape();
  for (let i = 0; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps;
    if (i === 0) sh.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); else sh.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
  }
  for (let i = steps; i >= 0; i--) {
    const a = a0 + ((a1 - a0) * i) / steps;
    sh.lineTo(Math.cos(a) * r0, Math.sin(a) * r0);
  }
  sh.closePath();
  return new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false }).translate(0, 0, -depth / 2);
}
const at = (x: number, y: number, z: number, rz = 0) => new THREE.Matrix4().makeRotationZ(rz).setPosition(x, y, z);
/** Stands a y-up shape on the ring, pointing outward. */
const radial = (a: number, r: number, z = 0) => new THREE.Matrix4().makeRotationZ(a - Math.PI / 2).setPosition(Math.cos(a) * r, Math.sin(a) * r, z);
/** Lays a y-up cylinder along the machine's axis. */
const axial = (x: number, y: number, z: number) => new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(x, y, z);
const cyl = (r: number, h: number, seg = 16, r2 = r) => new THREE.CylinderGeometry(r2, r, h, seg);
const box = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z);

function ring(b: PartBuilder, r0: number, r1: number, z: number, depth: number, n: number, gap = 0.02, tint: Tint = 0, steps = 5) {
  for (let i = 0; i < n; i++) b.add(sector(r0, r1, (i / n) * TAU + gap / 2, ((i + 1) / n) * TAU - gap / 2, depth, steps), at(0, 0, z), tint);
}

/** A small model set into a part, flat on its face. */
const inset = (b: PartBuilder, make: (b: PartBuilder) => void, deg: number, r: number, z: number, k: number) => {
  const a = (deg * Math.PI) / 180;
  const m = new THREE.Matrix4().makeScale(k, k, k).setPosition(Math.cos(a) * r, Math.sin(a) * r, z);
  make({ add: (g: THREE.BufferGeometry, own = new THREE.Matrix4(), t: Tint = 0, e = 24) => b.add(g, m.clone().multiply(own), t, e) } as PartBuilder);
};

function buildWheel(b: PartBuilder) {
  // Three instruments between the spokes, on a rail of their own: the Helm's three tools.
  ring(b, 1.04, 1.1, -0.06, 0.07, 8, 0.02, 0, 5);
  inset(b, NODE_MODELS.planner, 90, 1.07, 0.04, 0.98);
  inset(b, NODE_MODELS.learn, 225, 1.07, 0.1, 0.95);
  inset(b, NODE_MODELS.builder, 315, 1.07, 0.06, 0.92);
  ring(b, 1.5, 1.86, 0, 0.26, 8, 0.03, 0, 8);
  ring(b, 1.6, 1.76, 0.17, 0.08, 24, 0.05, 0, 2);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + TAU / 16;
    b.add(new THREE.LatheGeometry([[0.001, 0], [0.085, 0], [0.085, 0.1], [0.055, 0.16], [0.1, 0.46], [0.06, 0.78], [0.095, 0.86], [0.001, 0.86]].map(([x, y]) => new THREE.Vector2(x, y)), 10), radial(a, 0.62), 0, 40);
    b.add(cyl(0.12, 0.1, 10), radial(a, 1.91));
    // The king spoke's handle is the accent: on a real helm it marks straight ahead.
    b.add(new THREE.LatheGeometry([[0.001, 0], [0.06, 0], [0.12, 0.16], [0.085, 0.34], [0.115, 0.5], [0.07, 0.6], [0.001, 0.62]].map(([x, y]) => new THREE.Vector2(x, y)), 12), radial(a, 1.95), i === 1 ? 1 : 0, 40);
    b.add(cyl(0.045, 0.08, 6), axial(Math.cos(a) * 1.68, Math.sin(a) * 1.68, 0.24), 0);
  }
  ring(b, 0.34, 0.64, 0, 0.36, 8, 0.03);
  b.add(cyl(0.32, 0.46, 24), axial(0, 0, 0.02), 0);
  b.add(cyl(0.2, 0.12, 6), axial(0, 0, 0.3), 1);
  for (let i = 0; i < 8; i++) b.add(cyl(0.035, 0.06, 6), axial(Math.cos((i / 8) * TAU) * 0.49, Math.sin((i / 8) * TAU) * 0.49, 0.2));
}

/** The four kinds of thing on the map, each at its own corner. */
const MAPPED: [string, number][] = [["apis", 0], ["screens", Math.PI / 2], ["services", Math.PI], ["data", Math.PI * 1.5]];

function buildMap(b: PartBuilder, rand: () => number) {
  ring(b, 0.3, 1.62, 0, 0.1, 8, 0.015, 0, 1);
  // A small city of software on the plate: screens, services, data stores.
  const spots: [number, number][] = [];
  for (let x = -1.2; x <= 1.21; x += 0.4) for (let y = -1.2; y <= 1.21; y += 0.4) {
    const r = Math.hypot(x, y);
    if (r > 0.5 && r < 1.36 && !MAPPED.some(([, a]) => Math.hypot(x - Math.cos(a), y - Math.sin(a)) < 0.36)) spots.push([x, y]);
  }
  MAPPED.forEach(([id, a]) => inset(b, NODE_MODELS[id], (a * 180) / Math.PI, 1, id === "screens" ? 0.09 : 0.2, id === "screens" ? 1.15 : 1.4));
  spots.forEach(([x, y], i) => {
    const h = 0.1 + rand() * 0.34;
    const tint: Tint = i % 11 === 3 ? 1 : i % 7 === 2 ? 2 : 0;
    if (i % 5 === 1) b.add(cyl(0.11, h, 12), axial(x, y, 0.05 + h / 2), tint);
    else b.add(box(0.2 + rand() * 0.08, 0.2 + rand() * 0.08, h), at(x, y, 0.05 + h / 2), tint);
    if (i % 3 === 0 && x < 1) b.add(box(0.2, 0.025, 0.02), at(x + 0.2, y, 0.062), 1);
    if (i % 4 === 0 && y < 1) b.add(box(0.025, 0.2, 0.02), at(x, y + 0.2, 0.062));
  });
}

function buildCrew(b: PartBuilder) {
  ring(b, 0.55, 0.92, 0, 0.5, 12, 0.02, 0, 2);
  ring(b, 0.62, 0.85, 0.29, 0.08, 12, 0.06, 0, 2);
  b.add(new THREE.IcosahedronGeometry(0.4, 0), at(0, 0, 0), 1, 10);
  // Twelve cylinders, like a radial engine: one per agent. The first is the lead.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + Math.PI / 2;
    const t: Tint = i === 0 ? 1 : 0;
    b.add(cyl(0.15, 0.5, 14), radial(a, 1.16), t, 40);
    for (let k = 0; k < 4; k++) b.add(cyl(0.21, 0.035, 14), radial(a, 1.06 + k * 0.09), t, 40);
    b.add(cyl(0.2, 0.14, 8, 0.15), radial(a, 1.48), t);
    b.add(cyl(0.05, 0.16, 8), radial(a, 1.62), t);
    b.add(cyl(0.03, 0.62, 6), radial(a + 0.11, 1.15, 0.2));
  }
  // A rail round each crew, so the twelve read as six teams: lead, plan, build, review, improve, ship.
  let from = 0;
  for (const n of [1, 2, 3, 2, 2, 2]) {
    b.add(sector(1.76, 1.84, ((from - 0.4) / 12) * TAU + Math.PI / 2, ((from + n - 0.6) / 12) * TAU + Math.PI / 2, 0.16, n * 4), at(0, 0, 0), from ? 0 : 1);
    from += n;
  }
}

function buildVault(b: PartBuilder) {
  ring(b, 1.5, 1.78, 0, 0.42, 12, 0.02, 0, 4);
  ring(b, 1.2, 1.46, 0, 0.16, 6, 0.1, 0, 8);
  for (let i = 0; i < 36; i++) b.add(sector(1.76, 1.93, (i / 36) * TAU, ((i + 0.55) / 36) * TAU, 0.22, 1), at(0, 0, 0));
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * TAU;
    b.add(cyl(0.06, 0.08, 6), axial(Math.cos(a) * 1.64, Math.sin(a) * 1.64, 0.24), i % 3 === 0 ? 1 : 0);
  }
  for (let i = 0; i < 6; i++) b.add(box(0.62, 0.1, 0.1), at(Math.cos((i / 6) * TAU) * 0.9, Math.sin((i / 6) * TAU) * 0.9, 0, (i / 6) * TAU));
  ring(b, 0.5, 0.62, 0, 0.2, 6, 0.04, 0, 3);
  // What seals it: a firewall, no keys, its own user, no merge rights.
  inset(b, (m) => { for (let y = 0; y < 3; y++) for (let x = 0; x < 2; x++) m.add(box(0.19, 0.1, 0.12), at((x - 0.5) * 0.21 + (y % 2) * 0.06, (y - 1) * 0.12, 0), y === 1 && !x ? 1 : 0); }, 120, 0.9, 0.12, 1.1);
  inset(b, (m) => { m.add(sector(0.07, 0.13, 0, TAU * 0.999, 0.07, 14), at(-0.1, 0, 0), 1); m.add(box(0.24, 0.05, 0.06), at(0.14, 0, 0), 1); m.add(box(0.05, 0.1, 0.06), at(0.22, -0.06, 0), 1); m.add(box(0.5, 0.045, 0.05), at(0, 0, 0.07, 0.75)); }, 0, 0.9, 0.12, 1.1);
  inset(b, (m) => { m.add(cyl(0.19, 0.08, 16), axial(0, 0, 0)); m.add(cyl(0.1, 0.16, 16), axial(0, 0, 0.1), 2); }, 180, 0.9, 0.1, 1.1);
  inset(b, (m) => { m.add(box(0.36, 0.36, 0.06), at(0, 0, 0)); m.add(box(0.36, 0.07, 0.05), at(0, 0, 0.06, 0.78), 1); m.add(box(0.36, 0.07, 0.05), at(0, 0, 0.06, -0.78), 1); }, 300, 0.9, 0.1, 1);
}

/** Home Repo: the board everything plugs into. Three plugins, with one pin for each of their 18 skills. */
function buildKeel(b: PartBuilder) {
  ring(b, 0.24, 1.5, 0, 0.14, 12, 0.015, 0, 2);
  ring(b, 1.36, 1.5, 0.11, 0.08, 12, 0.08, 0, 2);
  b.add(cyl(0.22, 0.2, 6), axial(0, 0, 0.02));
  const plugin = (deg: number, r: number, w: number, d: number, h: number, pins: number, t: Tint) => inset(b, (m) => {
    m.add(box(w, d, h), at(0, 0, h / 2), t);
    const cols = Math.min(4, pins), rows = Math.ceil(pins / cols);
    for (let i = 0; i < pins; i++) m.add(cyl(0.035, 0.07, 8), axial(((i % cols) - (Math.min(cols, pins - Math.floor(i / cols) * cols) - 1) / 2) * 0.12, (Math.floor(i / cols) - (rows - 1) / 2) * 0.13, h + 0.03), t ? 0 : 2);
  }, deg, r, 0.07, 1);
  plugin(45, 0.85, 0.66, 0.52, 0.28, 5, 1);
  plugin(165, 0.9, 0.46, 0.4, 0.18, 1, 0);
  plugin(285, 0.9, 0.56, 0.5, 0.18, 12, 0);
  for (let i = 0; i < 3; i++) b.add(box(0.34, 0.05, 0.03), at(Math.cos(((45 + i * 120) * Math.PI) / 180) * 0.38, Math.sin(((45 + i * 120) * Math.PI) / 180) * 0.38, 0.085, ((45 + i * 120) * Math.PI) / 180), 1);
}

function buildGate(b: PartBuilder) {
  ring(b, 1.28, 1.6, 0, 0.24, 8, 0.03, 0, 6);
  // Iris blades that only open for the mint seal in the middle: my approval.
  for (let i = 0; i < 8; i++) b.add(sector(0.46, 1.3, (i / 8) * TAU, ((i + 0.86) / 8) * TAU, 0.07, 3), at(0, 0, (i % 2) * 0.05));
  inset(b, NODE_MODELS.ticket, 135, 0.95, 0.16, 1.05);
  inset(b, NODE_MODELS.pr, 315, 0.95, 0.16, 0.95);
  b.add(cyl(0.44, 0.2, 32), axial(0, 0, 0.06), 2);
  b.add(box(0.09, 0.22, 0.08), at(-0.13, -0.04, 0.2, 0.75));
  b.add(box(0.09, 0.42, 0.08), at(0.08, 0.02, 0.2, -0.62));
  for (let i = 0; i < 8; i++) b.add(cyl(0.05, 0.08, 6), axial(Math.cos(((i + 0.5) / 8) * TAU) * 1.44, Math.sin(((i + 0.5) / 8) * TAU) * 1.44, 0.15));
}

function buildStand(b: PartBuilder) {
  // The pedestal a ship's wheel stands on, behind and below it.
  for (let i = 0; i < 4; i++) b.add(cyl(0.62 - i * 0.04, 0.42, 4, 0.58 - i * 0.04), new THREE.Matrix4().makeRotationY(Math.PI / 4).setPosition(0, -1.5 - (3 - i) * 0.44 + 0.2, -0.55));
  b.add(box(1.7, 0.16, 1.5), at(0, -3.02, -0.5));
  b.add(box(2.2, 0.14, 1.9), at(0, -3.18, -0.5));
  for (const x of [-0.95, 0.95]) for (const z of [0.3, -1.3]) b.add(cyl(0.06, 0.08, 6), new THREE.Matrix4().setPosition(x, -3.08, z), 1);
  for (const x of [-0.5, 0.5]) b.add(box(0.14, 1.1, 0.5), at(x * 1.1, -2.4, -0.5, x * 0.25));
  b.add(box(0.5, 0.2, 0.06), at(0, -2.2, -0.08), 1);
}

/** What the pieces become at each node: a small clean model of the kind of software it is. */
const NODE_MODELS: Record<string, (b: PartBuilder) => void> = {
  helm(b) {
    ring(b, 0.2, 0.28, 0, 0.09, 8, 0.05, 1, 3);
    for (let i = 0; i < 8; i++) b.add(cyl(0.022, 0.32, 8), radial((i / 8) * TAU, 0.22), 0, 40);
    b.add(cyl(0.08, 0.14, 12), axial(0, 0, 0), 0);
  },
  planner(b) { b.add(box(0.4, 0.4, 0.06), at(0, 0, 0)); for (let i = 0; i < 6; i++) b.add(box(0.09, 0.12, 0.05), at(-0.12 + (i % 3) * 0.12, 0.08 - Math.floor(i / 3) * 0.17, 0.055), i === 1 ? 1 : 0); },
  learn(b) { [0, 1, 2].forEach((i) => b.add(box(0.4 - i * 0.04, 0.3, 0.085), at(i * 0.02, 0, -0.1 + i * 0.1, i * 0.16), i === 1 ? 1 : 0)); },
  builder(b) { b.add(box(0.46, 0.46, 0.05), at(0, 0, -0.05)); b.add(box(0.14, 0.14, 0.24), at(-0.1, 0.1, 0.09), 1); b.add(box(0.14, 0.14, 0.12), at(0.1, 0.08, 0.03)); b.add(box(0.14, 0.14, 0.18), at(0.08, -0.12, 0.06), 2); },
  screens(b) { b.add(box(0.42, 0.28, 0.05), at(0, 0, 0)); b.add(box(0.34, 0.06, 0.03), at(0, 0.08, 0.035), 2); },
  services(b) { b.add(box(0.24, 0.24, 0.24), at(0, 0, 0)); },
  data(b) { [0, 1, 2].forEach((i) => b.add(cyl(0.15, 0.075, 18), axial(0, 0, -0.09 + i * 0.09), i === 2 ? 2 : 0)); },
  apis(b) { b.add(box(0.2, 0.2, 0.14), at(0, 0, 0)); b.add(cyl(0.03, 0.16, 8), axial(-0.05, 0, 0.12), 1); b.add(cyl(0.03, 0.16, 8), axial(0.05, 0, 0.12), 1); },
  ticket(b) { b.add(box(0.42, 0.28, 0.05), at(0, 0, 0)); b.add(box(0.42, 0.07, 0.03), at(0, 0.1, 0.04), 1); },
  pr(b) { b.add(box(0.36, 0.42, 0.05), at(0, 0, 0)); [0, 1, 2].forEach((i) => b.add(box(0.24 - i * 0.04, 0.05, 0.03), at(-0.02, 0.11 - i * 0.11, 0.04), i ? 0 : 2)); },
  me(b) { ring(b, 0.23, 0.31, 0, 0.1, 8, 0.06, 0, 3); b.add(cyl(0.21, 0.12, 24), axial(0, 0, 0), 2); b.add(box(0.045, 0.11, 0.05), at(-0.06, -0.02, 0.08, 0.75)); b.add(box(0.045, 0.21, 0.05), at(0.04, 0.01, 0.08, -0.62)); },
  home(b) { b.add(box(0.46, 0.34, 0.06), at(0, 0, -0.04)); b.add(box(0.36, 0.12, 0.14), at(0, 0.07, 0.05), 1); b.add(box(0.15, 0.1, 0.08), at(-0.1, -0.08, 0.03)); b.add(box(0.15, 0.1, 0.08), at(0.1, -0.08, 0.03), 2); },
  merged(b) { b.add(box(0.28, 0.28, 0.28), at(0, 0, 0), 2); },
};
/** An agent is one cylinder of the engine. */
const agentModel = (lead: boolean) => (b: PartBuilder) => {
  const k = lead ? 1.45 : 1, t: Tint = lead ? 1 : 0;
  b.add(cyl(0.1 * k, 0.32 * k, 14), axial(0, 0, 0), t, 40);
  for (let i = 0; i < 4; i++) b.add(cyl(0.14 * k, 0.025 * k, 14), axial(0, 0, (-0.09 + i * 0.06) * k), t, 40);
  b.add(cyl(0.12 * k, 0.07 * k, 8), axial(0, 0, 0.18 * k), t);
};

// ---------- shaders ----------

const MOVE = /* glsl */ `
  attribute vec3 aC; attribute vec3 aD; attribute vec3 aT; attribute float aS; attribute float aTint;
  uniform float uScatter, uWeb, uTime; uniform mat4 uWebM;
  mat3 turn(float a, float b){ float c=cos(a), s=sin(a), d=cos(b), e=sin(b); return mat3(c,s,0.,-s,c,0.,0.,0.,1.)*mat3(1.,0.,0.,0.,d,e,0.,-e,d); }
  float spot(float k){ return smoothstep(aS*.55, aS*.55+.45, k); }
  float shown; // how much of the piece is left, so its outline goes with it
  // Piece to world: fly apart by uScatter (shrinking to nothing), or travel to a web node by uWeb.
  vec4 place(vec3 p, out mat3 r){
    float s = 1. - spot(1. - uScatter);
    float w = spot(uWeb); w = w*w*(3.-2.*w);
    r = turn(s*(aS-.5)*9. + w*(aS*6.), s*(aS*7.-3.) + w*aS*3.);
    vec3 q = r * (p - aC) * (1. - smoothstep(.55, 1., s));
    shown = 1. - smoothstep(.5, .9, s);
    vec4 home = modelMatrix * vec4(aC + aD*s + q, 1.);
    if (w <= 0.) return home;
    vec3 j = vec3(sin(aS*91.), sin(aS*57.), sin(aS*33.)) * .13;
    float bob = sin(uTime*.9 + aS*40.)*.018;
    vec4 node = uWebM * vec4(aT + j + vec3(0., bob, 0.), 1.);
    vec3 arc = vec3(0., 0., sin(w*3.14159)*(1.2+aS*2.));
    float k = mix(1., .34, w);
    vec4 c0 = modelMatrix * vec4(aC + aD*s, 1.);
    vec3 qs = mat3(modelMatrix) * q * k;
    float len = length(qs); if (w > .4 && len > .17) qs *= mix(1., .17/len, (w-.4)/.6);
    qs *= 1. - smoothstep(.72, 1., w); shown *= 1. - smoothstep(.8, .97, w);
    return vec4(mix(c0.xyz, node.xyz, w) + arc + qs, 1.);
  }`;

function materials() {
  const shared = {
    uScatter: { value: 0 }, uWeb: { value: 0 }, uTime: { value: 0 }, uWebM: { value: new THREE.Matrix4() },
    uTop: { value: new THREE.Color() }, uSide: { value: new THREE.Color() }, uDark: { value: new THREE.Color() },
    uLine: { value: new THREE.Color() }, uAccent: { value: new THREE.Color() }, uMint: { value: new THREE.Color() }, uBg: { value: new THREE.Color() },
    uDim: { value: 0 }, uPx: { value: new THREE.Vector2(1, 1) },
  };
  const face = new THREE.ShaderMaterial({
    uniforms: shared, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
    vertexShader: `${MOVE}
      varying vec3 vN; varying float vT;
      void main(){ mat3 r; vec4 w = place(position, r); vN = normalize(mat3(modelMatrix) * (r * normal)); vT = aTint; gl_Position = projectionMatrix * viewMatrix * w; }`,
    // Three tones by which way a face looks, as in a drafted isometric: top, side, shade.
    fragmentShader: `
      uniform vec3 uTop,uSide,uDark,uAccent,uMint,uBg; uniform float uDim; varying vec3 vN; varying float vT;
      void main(){
        vec3 n = normalize(vN);
        float up = dot(n, normalize(vec3(-.35,.85,.45))), fr = dot(n, normalize(vec3(-.5,.1,.86)));
        float k = clamp(.5 + .42*up + .2*fr, 0., 1.);
        vec3 c = k > .5 ? mix(uSide, uTop, (k-.5)*2.) : mix(uDark, uSide, k*2.);
        vec3 t = vT > 1.5 ? uMint : uAccent;
        if (vT > .5) c = t * mix(.5, 1.06, k);
        gl_FragColor = vec4(mix(c, uBg, uDim), 1.);
        #include <colorspace_fragment>
      }`,
  });
  // The silhouette: a shell pushed outward by a fixed number of pixels, seen from behind.
  const shell = new THREE.ShaderMaterial({
    uniforms: shared, side: THREE.BackSide,
    vertexShader: `attribute vec3 aSmooth; uniform vec2 uPx; ${MOVE}
      void main(){ mat3 r; vec4 w = place(position, r); vec4 c = projectionMatrix * viewMatrix * w;
        vec3 n = mat3(viewMatrix) * (mat3(modelMatrix) * (r * aSmooth)); vec2 d = normalize(n.xy + 1e-5);
        c.xy += d * uPx * c.w * 1.5 * shown; gl_Position = shown < .02 ? vec4(2., 2., 2., 1.) : c; }`,
    fragmentShader: `uniform vec3 uLine,uBg; uniform float uDim; void main(){ gl_FragColor = vec4(mix(uLine, uBg, uDim), 1.);
      #include <colorspace_fragment>
    }`,
  });
  const line = new THREE.ShaderMaterial({
    uniforms: shared, transparent: true,
    vertexShader: `${MOVE} varying float vT; void main(){ mat3 r; vec4 w = place(position, r); vT = aTint; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 uLine,uBg; uniform float uDim; varying float vT; void main(){ gl_FragColor = vec4(mix(uLine, uBg, uDim), vT > .5 ? .75 : .6);
      #include <colorspace_fragment>
    }`,
  });
  return { shared, face, shell, line };
}

// ---------- the machine ----------

type Part = { id: PartId; group: THREE.Group; u: ReturnType<typeof materials>["shared"] };

export type Machine = {
  frame: (pose: Pose, t: number, dt: number) => void;
  resize: (w: number, h: number) => void;
  look: (l: Look) => void;
  /** How far a part has come out of the stack, 0 to 1, and one detail on it: its spot and its label, in CSS pixels. */
  nearness: (id: PartId) => number;
  detailAt: (d: Detail) => { x: number; y: number; tx: number; ty: number };
  /** Screen position, in CSS pixels, of a part's right edge (for its label) and of a web node. */
  partAt: (id: PartId) => { x: number; y: number };
  nodeAt: (id: string) => { x: number; y: number };
  size: () => { w: number; h: number; phone: boolean; viewW: number; viewH: number };
  steer: (x: number) => void;
  dispose: () => void;
};

export function createMachine(canvas: HTMLCanvasElement): Machine {
  let s = 7;
  const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 1, 60);
  camera.position.z = 16;
  const root = new THREE.Group();
  scene.add(root);

  let w = 1, h = 1, viewW = 1, viewH = 1, phone = false;
  const webM = new THREE.Matrix4();
  const nodeIndex = new Map(NODES.map((n, i) => [n.id, i]));
  const nodePos = NODES.map(() => new THREE.Vector3());

  const build: Record<PartId, (b: PartBuilder) => void> = {
    wheel: buildWheel, map: (b) => buildMap(b, rand), crew: buildCrew, vault: buildVault, gate: buildGate, keel: buildKeel, stand: buildStand,
  };
  // A node's index is stored as its target; the real place is looked up when the screen's shape is known.
  const targetAttrs: { attr: THREE.BufferAttribute; nodes: Float32Array }[] = [];
  const parts: Part[] = (Object.keys(build) as PartId[]).map((id) => {
    const mine = NODES.map((n, i) => ({ n, i })).filter(({ n }) => n.owner === id);
    let k = 0;
    // The vault has no nodes of its own: it becomes the wall around the agents.
    const targets = (): [number, number, number] => {
      if (id === "vault") return [-1, (k++ * 0.6180339) % 1, 0];
      if (id === "stand") return [nodeIndex.get("helm")!, 0, 0];
      const weighted = mine.flatMap((m) => (m.n.big ? [m, m] : [m]));
      return [weighted[k++ % weighted.length].i, 0, 0];
    };
    const b = new PartBuilder(rand, targets);
    build[id](b);
    const { shared, face, shell, line } = materials();
    const faces = b.faces(), lines = b.lines();
    const group = new THREE.Group();
    for (const o of [new THREE.Mesh(faces, shell), new THREE.Mesh(faces, face), new THREE.LineSegments(lines, line)]) {
      o.frustumCulled = false;
      group.add(o);
    }
    for (const g of [faces, lines]) {
      const attr = g.getAttribute("aT") as THREE.BufferAttribute;
      targetAttrs.push({ attr, nodes: Float32Array.from(attr.array) });
    }
    shared.uWebM.value = webM;
    root.add(group);
    return { id, group, u: shared };
  });
  const partOf = Object.fromEntries(parts.map((p) => [p.id, p])) as Record<PartId, Part>;

  // The centre line every part sits on, dash-dot as on a drawing.
  const axis = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, -5), new THREE.Vector3(0, 0, 5)]), new THREE.LineDashedMaterial({ dashSize: 0.22, gapSize: 0.1, transparent: true }));
  axis.computeLineDistances();
  root.add(axis);

  // The web's threads, and the work moving along them.
  const threads = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(EDGES.length * 6), 3)), new THREE.LineBasicMaterial({ transparent: true }));
  threads.frustumCulled = false;
  scene.add(threads);
  const pulses = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshBasicMaterial(), EDGES.length);
  pulses.frustumCulled = false;
  scene.add(pulses);

  // The web's own models, and the wall of blocks around the agents.
  const nodeMat = materials();
  const still = (): [number, number, number] => [0, 0, 0];
  const drawn = (make: (b: PartBuilder) => void) => {
    const b = new PartBuilder(rand, still);
    make(b);
    const g = new THREE.Group(), f = b.faces(), l = b.lines();
    for (const o of [new THREE.Mesh(f, nodeMat.shell), new THREE.Mesh(f, nodeMat.face), new THREE.LineSegments(l, nodeMat.line)]) { o.frustumCulled = false; g.add(o); }
    g.rotation.set(-0.85, 0, 0.6, "XYZ");
    g.visible = false;
    scene.add(g);
    return g;
  };
  const nodeGroups = NODES.map((n) => drawn(n.owner === "crew" ? agentModel(n.id === "lead") : NODE_MODELS[n.id]));
  const brick = drawn((b) => b.add(box(0.17, 0.09, 0.14)));
  const bricks = Array.from({ length: 44 }, (_, i) => { if (!i) return brick; const c = brick.clone(); scene.add(c); return c; });

  const place = new THREE.Vector3();
  const layout = () => {
    // Phones get the web taller than it is wide, under the text.
    const half = phone ? [viewW * 0.43, viewH * 0.3] : [Math.min(viewW * 0.3, 3.6), viewH * 0.385];
    place.set(phone ? 0 : viewW * 0.17, phone ? -viewH * 0.11 : -viewH * 0.02, 0);
    NODES.forEach((n, i) => {
      const [x, y] = phone && n.phoneAt ? n.phoneAt : n.at;
      nodePos[i].set(x * half[0], y * half[1], 0);
    });
    const lead = nodePos[nodeIndex.get("lead")!];
    const wall = [half[0] * (phone ? 0.66 : 0.5), half[1] * (phone ? 0.4 : 0.6)];
    for (const { attr, nodes } of targetAttrs) {
      for (let i = 0; i < attr.count; i++) {
        const k = nodes[i * 3];
        if (k < 0) {
          const a = nodes[i * 3 + 1] * TAU;
          attr.setXYZ(i, lead.x + Math.cos(a) * wall[0], lead.y + half[1] * 0.02 + Math.sin(a) * wall[1], -0.2);
        } else attr.setXYZ(i, nodePos[k].x, nodePos[k].y, nodePos[k].z);
      }
      attr.needsUpdate = true;
    }
    webM.makeTranslation(place);
    nodeGroups.forEach((g, i) => g.position.copy(nodePos[i]).add(place));
    bricks.forEach((g, i) => {
      const a = (i / bricks.length) * TAU;
      g.position.set(lead.x + Math.cos(a) * wall[0], lead.y + half[1] * 0.02 + Math.sin(a) * wall[1], -0.2).add(place);
      g.rotation.set(-0.5, 0, Math.atan2(Math.cos(a) * wall[1], -Math.sin(a) * wall[0]));
    });
    const tp = threads.geometry.getAttribute("position") as THREE.BufferAttribute;
    EDGES.forEach(([a, b], i) => {
      const p = nodePos[nodeIndex.get(a)!], q = nodePos[nodeIndex.get(b)!];
      tp.setXYZ(i * 2, p.x + place.x, p.y + place.y, -0.1);
      tp.setXYZ(i * 2 + 1, q.x + place.x, q.y + place.y, -0.1);
    });
    tp.needsUpdate = true;
  };

  let steerTo = 0, steer = 0;
  let near = 0, nearZ = 0, nearS = 1, vaultTurn = 0; // the drawer: how far out, and which height it's at
  const apart = Object.fromEntries(parts.map((p) => [p.id, 0])) as Record<PartId, number>;
  const LIFT: Record<PartId, number> = { keel: -3, gate: -1.95, vault: -0.9, crew: 0.35, map: 1.55, wheel: 2.85, stand: 0 };
  const v = new THREE.Vector3(), q = new THREE.Vector3(), m4 = new THREE.Matrix4();
  const toScreen = (p: THREE.Vector3) => {
    p.project(camera);
    return { x: ((p.x + 1) / 2) * w, y: ((1 - p.y) / 2) * h };
  };
  const mix = THREE.MathUtils.lerp, ss = THREE.MathUtils.smoothstep;

  return {
    frame(pose, t, dt) {
      const o = pose.open * pose.open * (3 - 2 * pose.open);
      steer += (steerTo - steer) * Math.min(1, dt * 4);
      const soft = Math.min(1, dt * 4.5);
      if (pose.focus) nearZ += (LIFT[pose.focus] - nearZ) * (near < 0.03 ? 1 : soft);
      nearS += (pose.near.scale - nearS) * (near < 0.03 ? 1 : soft);
      near += ((pose.focus ? 1 : 0) - near) * soft;
      const scale = mix(pose.scale, nearS, near);
      root.position.set(mix(pose.x, pose.near.x, near), mix(pose.y, pose.near.y - nearZ * Math.sin(1.02) * scale, near), 0);
      root.scale.setScalar(scale);
      // Facing the visitor at first; stood on end, wheel up, once it opens. 60 degrees is the drawings' angle.
      root.rotation.set(mix(0.12, -1.02, o), mix(-0.5 + steer * 0.18, 0, o), 0, "XYZ");
      if (o < 0.01) vaultTurn = (vaultTurn + dt * 0.084) % TAU; // it stops where it is once the machine opens
      const home: Record<PartId, number> = { wheel: 0.62, map: 0.3, crew: 0, vault: -0.02, gate: -0.42, keel: -0.68, stand: 0 };
      for (const p of parts) {
        const side = pose.focus ? Math.sign(LIFT[p.id] - LIFT[pose.focus]) : 0;
        apart[p.id] += (side * 1.7 - apart[p.id]) * soft;
        p.group.position.set(0, 0, p.id === "stand" ? 0 : mix(home[p.id], LIFT[p.id], o) + apart[p.id]);
        p.group.rotation.z = p.id === "stand" ? 0 : mix({ wheel: steer * 0.9 + Math.sin(t * 0.35) * 0.16, map: 0, crew: 0, vault: -(vaultTurn > Math.PI ? vaultTurn - TAU : vaultTurn), gate: 0, keel: 0, stand: 0 }[p.id], Math.PI / 4, o) + pose.spin * (p.id === "wheel" ? 1 : 0);
        p.u.uTime.value = t;
        p.u.uScatter.value = 1 - pose.built[p.id] * (p.id === "stand" ? 1 - ss(pose.open, 0, 0.55) : 1);
        p.u.uWeb.value = p.id === "stand" ? 0 : pose.web;
        const dim = pose.focus && pose.focus !== p.id ? 0.8 : 0;
        p.u.uDim.value += (dim - p.u.uDim.value) * Math.min(1, dt * 6);
        p.group.visible = p.u.uScatter.value < 0.999;
      }
      (axis.material as THREE.LineDashedMaterial).opacity = 0.5 * o * (1 - ss(pose.web, 0, 0.3));
      const net = ss(pose.web, 0.65, 1);
      threads.visible = pulses.visible = net > 0.01;
      (threads.material as THREE.LineBasicMaterial).opacity = net * 0.42;
      if (pulses.visible) {
        EDGES.forEach(([a, b], i) => {
          const k = (t * 0.22 + i * 0.37) % 1;
          v.copy(nodePos[nodeIndex.get(a)!]); q.copy(nodePos[nodeIndex.get(b)!]);
          v.lerp(q, k).add(place);
          m4.makeScale(1, 1, 1).scale(q.setScalar(net * Math.sin(k * Math.PI))).setPosition(v.x, v.y, 0.05);
          pulses.setMatrixAt(i, m4);
        });
        pulses.instanceMatrix.needsUpdate = true;
      }
      nodeMat.shared.uTime.value = t;
      const size = phone ? 0.62 : 1;
      nodeGroups.forEach((g, i) => {
        const k = ss(pose.web, 0.6 + (i % 6) * 0.03, 0.82 + (i % 6) * 0.03);
        g.visible = k > 0.01;
        g.scale.setScalar(Math.max(0.001, k * size * (1 + 0.25 * Math.sin(k * Math.PI))));
        g.rotation.z = 0.6 + Math.sin(t * 0.4 + i) * 0.22;
      });
      bricks.forEach((g, i) => {
        const k = ss(pose.web, 0.68 + (i / bricks.length) * 0.2, 0.78 + (i / bricks.length) * 0.2);
        g.visible = k > 0.01;
        g.scale.setScalar(Math.max(0.001, k * (phone ? 0.5 : 0.9)));
      });
      renderer.render(scene, camera);
    },
    resize(cw, ch) {
      w = cw; h = ch;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      viewH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      viewW = viewH * camera.aspect;
      phone = w < 820;
      for (const u of [...parts.map((p) => p.u), nodeMat.shared]) u.uPx.value.set(2 / w, 2 / h);
      layout();
    },
    look(l) {
      const c = LOOKS[l];
      for (const u of [...parts.map((p) => p.u), nodeMat.shared]) {
        u.uTop.value.set(c.top); u.uSide.value.set(c.side); u.uDark.value.set(c.dark); u.uLine.value.set(c.line); u.uAccent.value.set(c.accent); u.uMint.value.set(c.mint); u.uBg.value.set(c.bg);
      }
      (axis.material as THREE.LineDashedMaterial).color.set(c.accent);
      (threads.material as THREE.LineBasicMaterial).color.set(c.line);
      (pulses.material as THREE.MeshBasicMaterial).color.set(c.accent);
    },
    nearness: (id) => near * (1 - Math.min(1, Math.abs(nearZ - LIFT[id]) / 0.5)),
    detailAt({ part, on: [deg, r, z], tag }) {
      const g = partOf[part].group;
      root.updateMatrixWorld();
      const a = THREE.MathUtils.degToRad(deg);
      const spot = toScreen(v.set(Math.cos(a) * r, Math.sin(a) * r, z).applyMatrix4(g.matrixWorld));
      const c = toScreen(v.set(0, 0, 0).applyMatrix4(g.matrixWorld));
      const R = (1.9 * root.scale.x * h) / viewH;
      return { ...spot, tx: c.x + tag[0] * R, ty: c.y - tag[1] * R };
    },
    partAt(id) {
      const g = partOf[id].group;
      root.updateMatrixWorld();
      v.set(0, 0, 0).applyMatrix4(g.matrixWorld);
      v.x += (id === "wheel" ? 2.5 : 1.85) * root.scale.x * (id === "wheel" ? 0.93 : 1);
      return toScreen(v);
    },
    nodeAt(id) {
      v.copy(nodePos[nodeIndex.get(id)!]).add(place);
      return toScreen(v);
    },
    size: () => ({ w, h, phone, viewW, viewH }),
    steer: (x) => { steerTo = x; },
    dispose() {
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose();
        if (mesh.material) (mesh.material as THREE.Material).dispose();
      });
      renderer.dispose();
    },
  };
}
