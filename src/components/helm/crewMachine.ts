// The AI Build Factory's own machine: the crew from the Builder's Helm, with every agent able to move by itself.

import * as THREE from "three";
import { CREW } from "./crew";
import { buildGate, crewAgent, crewCore, crewRail, crewWall, LOOKS, materials, PartBuilder } from "./machine";
import type { Look } from "./useLook";

const TAU = Math.PI * 2;
const TEAMS = CREW.filter((c) => c.agents).map((c) => ({ first: c.first!, n: c.agents!.length }));
const angleOf = (agent: number) => (agent / 12) * TAU + Math.PI / 2;

export type CrewPose = { x: number; y: number; scale: number; open: number; step: number; entrance: number };
export type CrewMachine = ReturnType<typeof createCrew>;

export function createCrew(canvas: HTMLCanvasElement) {
  let s = 11;
  const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 1, 60);
  camera.position.z = 16;
  const root = new THREE.Group(), engine = new THREE.Group();
  scene.add(root);
  root.add(engine);

  const piece = (make: (b: PartBuilder) => void, into: THREE.Group) => {
    const b = new PartBuilder(rand, () => [0, 0, 0]);
    make(b);
    const { shared, face, shell, line } = materials();
    const faces = b.faces(), group = new THREE.Group();
    for (const o of [new THREE.Mesh(faces, shell), new THREE.Mesh(faces, face), new THREE.LineSegments(b.lines(), line)]) {
      o.frustumCulled = false;
      group.add(o);
    }
    into.add(group);
    return { group, u: shared, out: 0, dim: 0, built: 1 };
  };
  const core = piece(crewCore, engine);
  const agents = Array.from({ length: 12 }, (_, i) => piece((b) => crewAgent(b, i), engine));
  const rails = TEAMS.map(({ first, n }) => piece((b) => crewRail(b, first, n), engine));
  const wall = piece(crewWall, root);
  const gate = piece(buildGate, root);
  wall.built = gate.built = 0;
  const all = [core, ...agents, ...rails, wall, gate];

  let w = 1, h = 1, viewW = 1, viewH = 1, turn = 0, tip = 0;
  const v = new THREE.Vector3();
  const toScreen = (p: THREE.Vector3) => {
    p.project(camera);
    return { x: ((p.x + 1) / 2) * w, y: ((1 - p.y) / 2) * h };
  };
  const mix = THREE.MathUtils.lerp;

  return {
    frame({ x, y, scale, open, step, entrance }: CrewPose, t: number, dt: number) {
      // In the calm version (t is 0) everything is where it's going at once.
      const soft = (rate: number) => (t === 0 ? 1 : 1 - Math.exp(-rate * dt));
      const team = step >= 0 && step < TEAMS.length ? TEAMS[step] : null;
      const sealed = step >= TEAMS.length, atGate = step === TEAMS.length + 1;
      // The engine turns like a revolver: the team being shown comes to the top.
      const goal = team ? Math.PI / 2 - angleOf(team.first + (team.n - 1) / 2) : open > 0.5 ? 0 : t * 0.12;
      const to = goal + Math.round((turn - goal) / TAU) * TAU;
      turn += (to - turn) * soft(5);
      tip += ((sealed ? 1 : 0) - tip) * soft(4);
      root.position.set(x, y, 0);
      root.scale.setScalar(scale * mix(1, 0.86, tip));
      root.rotation.set(mix(mix(0.12, -0.42, open), -0.78, tip), mix(-0.5, -0.12, open), 0, "XYZ");
      engine.rotation.z = turn;

      agents.forEach((p, i) => {
        const on = team && i >= team.first && i < team.first + team.n, a = angleOf(i);
        p.out += ((on ? 0.72 : sealed ? 0 : (team ? 0.06 : 0.4) * open) - p.out) * soft(5);
        p.dim += (((team && !on) || atGate ? 0.78 : 0) - p.dim) * soft(6);
        p.group.position.set(Math.cos(a) * p.out, Math.sin(a) * p.out, on ? p.out * 0.35 : 0);
        p.built = 1 - entrance * 0.6 * Math.sin(Math.PI * Math.min(1, Math.max(0, t * 0.5 - i * 0.05)));
      });
      rails.forEach((p, i) => {
        const on = team === TEAMS[i], a = angleOf(TEAMS[i].first + (TEAMS[i].n - 1) / 2);
        p.out += ((on ? 1 : sealed ? 0 : (team ? 0.1 : 0.62) * open) - p.out) * soft(5);
        p.dim += (((team && !on) || atGate ? 0.78 : 0) - p.dim) * soft(6);
        p.group.position.set(Math.cos(a) * p.out, Math.sin(a) * p.out, on ? p.out * 0.25 : 0);
      });
      core.dim += (((team && step > 0) || atGate ? 0.6 : 0) - core.dim) * soft(6);
      wall.built += ((sealed ? 1 : 0) - wall.built) * soft(sealed ? 2.6 : 5);
      wall.dim += ((atGate ? 0.7 : 0) - wall.dim) * soft(6);
      gate.built += ((atGate ? 1 : 0) - gate.built) * soft(atGate ? 2.8 : 5);
      gate.group.position.set(0, 0, 1.5);
      gate.group.scale.setScalar(0.92);
      for (const p of all) {
        p.u.uTime.value = t;
        p.u.uDim.value = p.dim;
        p.u.uScatter.value = 1 - p.built;
        p.group.visible = p.built > 0.004;
      }
      renderer.render(scene, camera);
    },
    resize(cw: number, ch: number) {
      w = cw;
      h = ch;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      viewH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      viewW = viewH * camera.aspect;
      for (const p of all) p.u.uPx.value.set(2 / w, 2 / h);
    },
    look(l: Look) {
      const c = LOOKS[l];
      for (const { u } of all) {
        u.uTop.value.set(c.top); u.uSide.value.set(c.side); u.uDark.value.set(c.dark); u.uLine.value.set(c.line); u.uAccent.value.set(c.accent); u.uMint.value.set(c.mint); u.uBg.value.set(c.bg);
      }
    },
    /** Where an agent's outer end is on screen, and how far out it has come, 0 to 1. */
    agentAt(i: number) {
      root.updateMatrixWorld();
      const a = angleOf(i);
      return { ...toScreen(v.set(Math.cos(a) * 1.72, Math.sin(a) * 1.72, 0).applyMatrix4(agents[i].group.matrixWorld)), out: agents[i].out / 0.72 };
    },
    /** Where one of the wall's four locks is on screen, and how much of the wall is up. */
    wallAt(i: number) {
      root.updateMatrixWorld();
      const a = ((i + 0.5) / 4) * TAU;
      return { ...toScreen(v.set(Math.cos(a) * 2.23, Math.sin(a) * 2.23, 0.6).applyMatrix4(wall.group.matrixWorld)), out: wall.built };
    },
    size: () => ({ w, h, viewW, viewH, phone: w < 820 }),
    dispose() {
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        if (m.material) (m.material as THREE.Material).dispose();
      });
      renderer.dispose();
    },
  };
}
