import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { WORKFLOW_BLUEPRINTS } from "@/data/workflows";

function collectProductionFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectProductionFiles(full));
    } else if (
      (entry.name.endsWith(".ts") ||
        entry.name.endsWith(".tsx") ||
        entry.name.endsWith(".css")) &&
      !entry.name.includes(".test.")
    ) {
      files.push(full);
    }
  }
  return files;
}

describe("anti-slop craft floor and workflow canvas geometry audit", () => {
  it("enforces non-overlapping node geometry and bounds across all 6 workflow blueprints", () => {
    const NODE_W = 228;
    const NODE_H = 136;
    const CANVAS_W = 1200;
    const CANVAS_H = 540;
    const MIN_GAP = 12;

    for (const bp of WORKFLOW_BLUEPRINTS) {
      for (let i = 0; i < bp.nodes.length; i += 1) {
        const a = bp.nodes[i];
        expect(a.x).toBeGreaterThanOrEqual(12);
        expect(a.y).toBeGreaterThanOrEqual(12);
        expect(a.x + NODE_W).toBeLessThanOrEqual(CANVAS_W - 12);
        expect(a.y + NODE_H).toBeLessThanOrEqual(CANVAS_H - 12);

        for (let j = i + 1; j < bp.nodes.length; j += 1) {
          const b = bp.nodes[j];
          const overlapX =
            a.x < b.x + NODE_W + MIN_GAP && a.x + NODE_W + MIN_GAP > b.x;
          const overlapY =
            a.y < b.y + NODE_H + MIN_GAP && a.y + NODE_H + MIN_GAP > b.y;
          expect(
            overlapX && overlapY,
            `Nodes "${a.id}" and "${b.id}" collide or lack gutter in blueprint "${bp.id}"`
          ).toBe(false);
        }
      }
    }
  });

  it("bans transition-all, emoji icons, hardcoded binary download URLs, and wallpaper grid headers", () => {
    const srcRoot = path.resolve(__dirname, "..");
    const files = collectProductionFiles(srcRoot);
    const emojiRegex = /[\u{1F300}-\u{1FAFF}]/u;

    for (const file of files) {
      const rel = path.relative(srcRoot, file);
      const text = fs.readFileSync(file, "utf8");

      expect(text.includes("transition-all"), `transition-all in ${rel}`).toBe(
        false
      );
      expect(
        /transition\s*:\s*all\b/.test(text),
        `transition: all in ${rel}`
      ).toBe(false);
      expect(emojiRegex.test(text), `Emoji icon found in ${rel}`).toBe(false);
      expect(
        text.includes("bg-workstation-grid"),
        `Leftover wallpaper grid in ${rel}`
      ).toBe(false);
      expect(
        text.includes("releases/download/"),
        `Hardcoded GitHub release binary URL in ${rel}`
      ).toBe(false);
    }
  });
});
