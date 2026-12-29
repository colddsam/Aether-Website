import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { SITE_URL } from "./constants";

function collectSourceFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(full));
    } else if (
      (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) &&
      !entry.name.includes(".test.")
    ) {
      files.push(full);
    }
  }
  return files;
}

describe("static internal href integrity across app and components", () => {
  it("resolves every literal internal href='/...' to a valid published route", () => {
    const validRoutes = new Set(
      sitemap().map((entry) => {
        const stripped = entry.url.replace(SITE_URL, "");
        return stripped === "" ? "/" : stripped;
      })
    );

    const srcRoot = path.resolve(__dirname, "..");
    const files = [
      ...collectSourceFiles(path.join(srcRoot, "app")),
      ...collectSourceFiles(path.join(srcRoot, "components")),
    ];

    const hrefRegex = /href=["'](\/[^"'#?]*)[^"']*["']/g;
    const checked: string[] = [];

    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      let match: RegExpExecArray | null = null;
      while ((match = hrefRegex.exec(content)) !== null) {
        const route = match[1] === "" ? "/" : match[1];
        checked.push(route);
        expect(
          validRoutes.has(route),
          `Broken internal link "${route}" found in ${path.relative(
            srcRoot,
            file
          )}`
        ).toBe(true);
      }
    }

    expect(checked.length).toBeGreaterThan(25);
  });
});
