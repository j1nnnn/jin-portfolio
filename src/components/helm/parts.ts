// The Builder's Helm as data: its parts, what each is made of, the web they turn into, and where the page's
// scroll has got to. No three.js here, so the page can use it before the 3D loads (ADR 0006).

import type { ExperienceId } from "@/content/personal";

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

export const PARTS: { id: PartId; name: string; note: string; text: string; credit?: string }[] = [
  { id: "wheel", name: "Builder's Helm", note: "where I steer", text: "My personal AI system. It shows me software in 3D, teaches me anything I point it at, and plans my day." },
  { id: "map", name: "The map", note: "software I can see", text: "I say “map this project” and its software appears in 3D: screens, services, data stores and outside APIs." },
  { id: "crew", name: "The crew", note: "12 Claude Code agents", text: "The AI Build Factory. One agent leads. The others plan, build test-first, review and open pull requests.", credit: "Adapted from another engineer's setup on OpenRig, an open-source framework." },
  { id: "vault", name: "The wall", note: "isolation", text: "The crew works sealed off: no keys, no route to my home network, no merge rights." },
  { id: "gate", name: "The gate", note: "my approval", text: "Nothing gets through on its own. I approve every merge." },
  { id: "keel", name: "The keel", note: "Home Repo", text: "What everything rests on. One private repo holds my rules, my guards and 18 skills, for every project I connect and both of my computers.", credit: "The idea follows Matt Pocock's Home Repo pattern." },
];

/** What each role adds, oldest first: the machine gets built the way the career did. */
export const REVS: { id: ExperienceId; rev: string; adds: PartId[]; part: string }[] = [
  { id: "wf-intern", rev: "A", adds: ["stand"], part: "the base" },
  { id: "wf-analyst", rev: "B", adds: ["gate", "vault"], part: "the gate and the wall" },
  { id: "wf-engineer", rev: "C", adds: ["crew", "map"], part: "the engine and the map" },
  { id: "prolink", rev: "D", adds: ["wheel", "keel"], part: "the wheel and the keel" },
];

export const clamp = (n: number) => Math.min(1, Math.max(0, n));

/** 0 at the region's top, 1 when its end reaches the bottom of the screen. */
export const through = (el: HTMLElement | null, vh: number) => {
  if (!el) return 0;
  const r = el.getBoundingClientRect();
  return clamp(-r.top / Math.max(1, r.height - vh));
};

/** The "take it apart" region opens on the whole machine, then gives each part an equal share. */
const LEAD_IN = 0.1;
/** Which part is out at this progress through the region; -1 while the machine is still opening. */
export const partAt = (p: number) => (p <= LEAD_IN ? -1 : Math.min(PARTS.length - 1, Math.floor(((p - LEAD_IN) / (1 - LEAD_IN)) * PARTS.length)));
/** The progress that puts a part in the middle of its share. */
export const progressOfPart = (i: number) => LEAD_IN + ((1 - LEAD_IN) * (i + 0.5)) / PARTS.length;
/** Which role the Experience region is on. */
export const roleAt = (p: number) => Math.min(REVS.length - 1, Math.max(0, Math.round(p * REVS.length - 0.5)));
