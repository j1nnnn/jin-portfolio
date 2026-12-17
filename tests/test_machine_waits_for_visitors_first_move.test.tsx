import { act, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Home from "@/app/page";

// WebGL can't run in jsdom: the stub reports ready the way the real machine does once it has drawn.
vi.mock("@/components/helm/LiveMachine", () => ({
  default: ({ onReady }: { onReady: () => void }) => {
    queueMicrotask(onReady);
    return <div data-testid="machine" />;
  },
}));

// A file of its own: the first-move flag lives for the page's life (module state).
describe("the home page's machine", () => {
  it("stays a still until the visitor's first move, then goes live and the still goes", async () => {
    const { container } = render(<Home />);
    const still = container.querySelector(".still")!;
    expect(screen.queryByTestId("machine")).not.toBeInTheDocument();
    expect(still).not.toHaveAttribute("data-gone");

    act(() => void window.dispatchEvent(new Event("touchstart")));
    expect(await screen.findByTestId("machine")).toBeInTheDocument();
    await vi.waitFor(() => expect(still).toHaveAttribute("data-gone"));
  });
});
