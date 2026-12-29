import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { DOC_PAGES, getDocBySlug, getDocNeighbors } from "@/data/docs";
import { FEATURE_GROUPS, getFeatureBySlug } from "@/data/engine-facts";

describe("route and content cross-link integrity", () => {
  it("maps every feature group docSlug to an existing published documentation page", () => {
    for (const group of FEATURE_GROUPS) {
      expect(getFeatureBySlug(group.slug)).toBeDefined();
      const doc = getDocBySlug(group.docSlug.split("/"));
      expect(doc, `Missing doc page for ${group.docSlug}`).toBeDefined();
    }
  });

  it("maintains contiguous prev/next pagination across all 12 documentation chapters", () => {
    expect(DOC_PAGES).toHaveLength(12);
    const first = getDocNeighbors(DOC_PAGES[0].slugPath);
    expect(first.prev).toBeNull();
    expect(first.next?.slugPath).toBe(DOC_PAGES[1].slugPath);

    const last = getDocNeighbors(DOC_PAGES[DOC_PAGES.length - 1].slugPath);
    expect(last.next).toBeNull();
    expect(last.prev?.slugPath).toBe(DOC_PAGES[DOC_PAGES.length - 2].slugPath);
  });

  it("generates a complete sitemap covering static pages, 7 feature routes, and 12 doc routes", () => {
    const entries = sitemap();
    expect(entries.length).toBe(9 + FEATURE_GROUPS.length + DOC_PAGES.length);
    const urls = new Set(entries.map((e) => e.url));
    expect(urls.has("https://aether-engine.dev")).toBe(true);
    expect(urls.has("https://aether-engine.dev/download")).toBe(true);
    expect(urls.has("https://aether-engine.dev/features/gpu-renderer")).toBe(
      true
    );
    expect(
      urls.has("https://aether-engine.dev/docs/automation/native-mcp")
    ).toBe(true);
  });
});
