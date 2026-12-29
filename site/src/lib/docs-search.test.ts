import { describe, expect, it } from "vitest";
import { DOC_PAGES, getDocBySlug } from "@/data/docs";
import { searchDocs } from "./docs-search";

describe("published documentation index and search", () => {
  it("indexes real published doc routes and section anchors", () => {
    const mcpHits = searchDocs("mcp-http 127.0.0.1");
    expect(mcpHits.length).toBeGreaterThan(0);
    for (const hit of mcpHits) {
      const [routePart] = hit.href.replace(/^\/docs\//, "").split("#");
      expect(getDocBySlug(routePart.split("/"))).toBeDefined();
    }
  });

  it("finds renderer tier and 3DGS specifics accurately", () => {
    const hits = searchDocs("Rg32Uint visibility buffer");
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0].href).toContain("/docs/rendering/tiers-and-capabilities");
  });

  it("returns empty array for empty or unmatched queries", () => {
    expect(searchDocs("   ")).toEqual([]);
    expect(searchDocs("unreal-nanite-blueprint-marketplace-xyz")).toEqual([]);
    expect(DOC_PAGES.length).toBe(12);
  });
});
