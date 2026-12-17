"use client";

// Steering: the page's stops in order, and the one number that ties the helm to the scroll. A course of 2.5
// is halfway from the third stop to the fourth. Scrolling turns the helm; turning the helm scrolls.

import { SECTIONS } from "@/content/sections";

export const STOPS = [{ id: "top", label: "Start" }, { id: "how", label: "How I build" }, ...SECTIONS] as const;
const LAST = STOPS.length - 1;

/** What the visitor is pointing the big wheel at on the first page: a stop, or a free angle while they drag it. */
export const aim: { stop: number | null; turn: number | null } = { stop: null, turn: null };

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

/** The headings round the big wheel, in degrees from the right, anticlockwise: an arc that leaves room for the stand. */
export const HEADINGS = STOPS.slice(1).map((s, i, all) => ({ ...s, stop: i + 1, deg: 200 - (220 / (all.length - 1)) * i }));
/** The wheel's one orange handle sits here when the wheel is straight. */
export const KING = 67.5;
