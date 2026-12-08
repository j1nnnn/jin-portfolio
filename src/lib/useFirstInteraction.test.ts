import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

let useFirstInteraction: typeof import("./useFirstInteraction").useFirstInteraction;

describe("useFirstInteraction", () => {
  // The flag lives in the module (one per page load), so each test gets a fresh module.
  beforeEach(async () => {
    vi.resetModules();
    ({ useFirstInteraction } = await import("./useFirstInteraction"));
  });

  it.each(["pointerdown", "pointermove", "touchstart", "keydown", "wheel", "scroll"])(
    "stays false until the visitor's first move, then turns true on %s",
    (type) => {
      const { result } = renderHook(() => useFirstInteraction());
      expect(result.current).toBe(false);

      act(() => void window.dispatchEvent(new Event(type)));
      expect(result.current).toBe(true);
    },
  );

  it("starts true when the caller already knows the visitor is engaged", () => {
    const { result } = renderHook(() => useFirstInteraction(true));
    expect(result.current).toBe(true);
  });

  it("is shared: a move seen by one caller wakes a caller mounted later", () => {
    const first = renderHook(() => useFirstInteraction());
    act(() => void window.dispatchEvent(new Event("keydown")));
    expect(first.result.current).toBe(true);

    const later = renderHook(() => useFirstInteraction());
    expect(later.result.current).toBe(true);
  });
});
