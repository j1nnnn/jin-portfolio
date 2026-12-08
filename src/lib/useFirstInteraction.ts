"use client";

import { useEffect, useSyncExternalStore } from "react";

/** The visitor's moves that wake the 3D: any of them, once, anywhere on the page. */
const WAKE_EVENTS = ["pointerdown", "pointermove", "touchstart", "keydown", "wheel", "scroll"] as const;

let woken = false;
const listeners = new Set<() => void>();

const wake = () => {
  if (woken) return;
  woken = true;
  for (const type of WAKE_EVENTS) window.removeEventListener(type, wake);
  for (const notify of listeners) notify();
};

const subscribe = (notify: () => void) => {
  listeners.add(notify);
  if (!woken) for (const type of WAKE_EVENTS) window.addEventListener(type, wake, { passive: true });
  return () => listeners.delete(notify);
};

/**
 * True from the visitor's first move on the page (pointer, touch, key, wheel or scroll); false until
 * then, and on the server. The 3D scenes wait for it: three.js is most of the home page's JavaScript,
 * and running it on load blocked a phone's main thread for ~600 ms before the visitor did anything.
 * Desktop visitors wake it as soon as they move the mouse; phone visitors on their first touch or
 * scroll. Once woken it stays woken for the page's life, so a scene mounted later starts at once.
 * Pass `already` when the visitor is known to be engaged (they arrived by clicking "Back to the island").
 */
export function useFirstInteraction(already = false): boolean {
  const seen = useSyncExternalStore(subscribe, () => woken, () => false);
  useEffect(() => {
    if (already) wake();
  }, [already]);
  return seen || already;
}
