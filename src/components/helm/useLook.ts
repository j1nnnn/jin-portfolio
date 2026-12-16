"use client";

import { useSyncExternalStore } from "react";

/** Ink is dark mode and the default; paper is light mode (Jin, 2026-12-16). */
export type Look = "ink" | "paper";

// The page's root element holds the look: a script in the layout sets it before the first paint, from the
// visitor's last choice.
const listeners = new Set<() => void>();
const read = (): Look => (document.documentElement.dataset.look === "paper" ? "paper" : "ink");
const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};

export const useLook = () => useSyncExternalStore(subscribe, read, (): Look => "ink");

/** Switches the look and remembers it for the visitor's next visit. */
export function setLook(look: Look) {
  document.documentElement.dataset.look = look;
  try {
    localStorage.setItem("look", look);
  } catch {
    /* storage blocked: it lasts for this visit */
  }
  listeners.forEach((notify) => notify());
}
