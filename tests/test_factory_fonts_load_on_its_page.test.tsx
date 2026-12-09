import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FactoryCase } from "@/components/case/FactoryCase";
import { ShowcaseCase } from "@/components/case/ShowcaseCase";
import { projects } from "@/content/projects";

const project = (id: string) => projects.find((p) => p.id === id)!;
const fontPreloads = () =>
  [...document.head.querySelectorAll('link[rel="preload"][as="font"]')].map((l) => l.getAttribute("href"));

// The console is the Software Factory's largest paint, so its font must not be found late in the CSS
// (SOF-400). The other case studies never draw it and must not pay for it. A file of its own: React
// remembers what it preloaded for the whole document, so it can't share a document with other tests.
describe("the Software Factory's own fonts", () => {
  it("are preloaded on its page, and only there", () => {
    render(<ShowcaseCase project={project("jepa")} />);
    expect(fontPreloads()).toEqual([]);

    render(<FactoryCase project={project("factory")} />);
    expect(fontPreloads()).toEqual(
      expect.arrayContaining(["/fonts/jetbrains-mono-latin-400.woff2", "/fonts/instrument-serif-ascii-400.woff2"]),
    );
  });
});
