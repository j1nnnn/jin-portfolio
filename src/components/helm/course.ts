"use client";

// Steering: the page's stops in order, and the one number that ties the helm to the scroll. A course of 2.5
// is halfway from the third stop to the fourth. Scrolling turns the helm; turning the helm scrolls.

import { SECTIONS } from "@/content/sections";

export const STOPS = [{ id: "top", label: "Start" }, { id: "how", label: "How I build" }, ...SECTIONS] as const;
const LAST = STOPS.length - 1;

/**
 * What the first page's big wheel and the 3D behind it tell each other. The visitor points the wheel at a stop, or
 * drags it to a free angle; while they're at it (`held`), the machine acts out the stop. Each frame the machine says
 * where the ring's names belong, in pixels of the screen, and how much of them to show; `railAt` answers which rail is
 * under a spot on the screen, or -1.
 */
export const aim: {
  stop: number | null; turn: number | null; held: boolean;
  place: ((at: { x: number; y: number }[], show: number) => void) | null;
  railAt: ((x: number, y: number) => number) | null;
} = { stop: null, turn: null, held: false, place: null, railAt: null };

const tops = () => {
  const most = document.documentElement.scrollHeight - window.innerHeight;
  return STOPS.map(({ id }, i) => {
    const el = document.getElementById(id);
    return i === 0 || !el ? 0 : Math.min(most, el.getBoundingClientRect().top + window.scrollY - (id === "how" ? 0 : 56));
  });
};

export function courseNow(): number {
  const at = tops(), y = window.scrollY;
  let i = 0;
  while (i < LAST && y >= at[i + 1] - 1) i++;
  return i === LAST ? LAST : i + Math.min(1, Math.max(0, (y - at[i]) / Math.max(1, at[i + 1] - at[i])));
}

const scrollFor = (course: number) => {
  const at = tops(), c = Math.min(LAST, Math.max(0, course)), i = Math.min(LAST - 1, Math.floor(c));
  return at[i] + (at[i + 1] - at[i]) * (c - i);
};

/** The turn from one angle to another, in degrees, the short way round. */
export const shortWay = (from: number, to: number) => ((((to - from + 540) % 360) + 360) % 360) - 180;

/** Whether a click on a stop's link sails there. A new tab, or a link followed by keyboard, is left to the browser: it moves the focus too. */
export const takesTheHelm = (e: { detail: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean }) => e.detail > 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey;

const TAKES_IT_BACK = ["wheel", "touchstart", "pointerdown", "keydown"];
let stop = () => {};
/** Ends any sail under way, for when the page is left. */
export const dropAnchor = () => stop();

/** Puts the page where the helm is, while it's being turned by hand. */
export const steerTo = (course: number) => {
  stop();
  window.scrollTo({ top: scrollFor(course), behavior: "instant" });
};

/** Sails to a stop, through everything on the way. Any move of the visitor's own takes the helm back. */
export function sailTo(i: number, reduced: boolean) {
  stop();
  const to = scrollFor(i), from = window.scrollY, far = Math.abs(to - from) / window.innerHeight;
  window.history.replaceState(null, "", i ? `#${STOPS[i].id}` : window.location.pathname + window.location.search);
  if (reduced || far < 0.01) return window.scrollTo({ top: to, behavior: "instant" });
  const ms = Math.min(2800, 900 + far * 130);
  let raf = 0, t0 = 0;
  const end = () => {
    cancelAnimationFrame(raf);
    for (const e of TAKES_IT_BACK) window.removeEventListener(e, end);
    stop = () => {};
  };
  stop = end;
  const tick = (now: number) => {
    if (!t0) {
      t0 = now;
      // Only now: the key press that set sail was still on its way up to the window.
      for (const e of TAKES_IT_BACK) window.addEventListener(e, end, { passive: true });
    }
    const k = Math.min(1, (now - t0) / ms), e = k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2;
    window.scrollTo({ top: from + (to - from) * e, behavior: "instant" });
    if (k < 1) raf = requestAnimationFrame(tick);
    else end();
  };
  raf = requestAnimationFrame(tick);
}

const THERE: Record<Exclude<(typeof STOPS)[number]["id"], "top">, string> = {
  how: "The two systems behind my projects, taken apart",
  work: "AI Build Factory, Pro-Link AI, Human In Tech and more",
  experience: "What each role added to the machine",
  skills: "Every one backed by real work",
  about: "Who's at the helm",
  services: "What I can build for you",
  contact: "Tell me what you need built",
};
/** Degrees from one heading to the next. */
export const APART = 220 / (STOPS.length - 2);
/** The headings round the big wheel, in degrees from the right, anticlockwise: an arc that leaves room for the stand. */
export const HEADINGS = STOPS.slice(1).map((s, i) => ({ ...s, stop: i + 1, deg: 200 - APART * i, there: THERE[s.id as keyof typeof THERE] }));
/** The wheel's one orange handle sits here when the wheel is straight. */
export const KING = 67.5;

/** The heading nearest to a turn of the big wheel, and the turn with a notch at each heading: it clings there, then lets go. */
export function notch(turn: number): { i: number; turn: number } {
  const i = Math.min(HEADINGS.length - 1, Math.max(0, Math.round((HEADINGS[0].deg - KING - turn) / APART)));
  const there = HEADINGS[i].deg - KING, off = turn - there, half = APART / 2;
  return { i, turn: there + Math.sign(off) * half * (Math.abs(off) / half) ** 1.7 };
}
