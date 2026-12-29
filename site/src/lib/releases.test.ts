import { beforeEach, describe, expect, it } from "vitest";
import {
  classifyReleaseAsset,
  extractMarkdownBullets,
  formatBytes,
  getLatestRelease,
  parseGitHubRelease,
  resetReleaseMemoryCacheForTests,
  type GitHubReleaseRaw,
} from "./releases";

describe("release asset classification and platform matching", () => {
  beforeEach(() => {
    resetReleaseMemoryCacheForTests();
  });

  it("maps desktop workflow archives to their exact editor platforms", () => {
    const win = classifyReleaseAsset({
      name: "aether-windows-x86_64.zip",
      size: 38_797_312,
      content_type: "application/zip",
      browser_download_url:
        "https://github.com/colddsam/Aether/releases/download/v0.1.0/aether-windows-x86_64.zip",
    });
    expect(win.category).toBe("editor-bundle");
    expect(win.platform).toBe("windows");
    expect(win.architecture).toBe("x86_64");
    expect(win.formattedSize).toBe("37.0 MB");

    const linux = classifyReleaseAsset({
      name: "aether-linux-x86_64.tar.gz",
      size: 31_457_280,
      browser_download_url:
        "https://github.com/colddsam/Aether/releases/download/v0.1.0/aether-linux-x86_64.tar.gz",
    });
    expect(linux.category).toBe("editor-bundle");
    expect(linux.platform).toBe("linux");

    const mac = classifyReleaseAsset({
      name: "aether-macos-universal.tar.gz",
      size: 52_428_800,
      browser_download_url:
        "https://github.com/colddsam/Aether/releases/download/v0.1.0/aether-macos-universal.tar.gz",
    });
    expect(mac.category).toBe("editor-bundle");
    expect(mac.platform).toBe("macos");
    expect(mac.architecture).toContain("Universal");
  });

  it("never maps WebGPU WASM or Android JNI bundles as desktop editor packages", () => {
    const wasm = classifyReleaseAsset({
      name: "aether-webgpu.tar.gz",
      size: 6_291_456,
      browser_download_url:
        "https://github.com/colddsam/Aether/releases/download/v0.1.0/aether-webgpu.tar.gz",
    });
    expect(wasm.category).toBe("runtime-bundle");
    expect(wasm.platform).toBeNull();

    const android = classifyReleaseAsset({
      name: "aether-android-arm64.tar.gz",
      size: 11_534_336,
      browser_download_url:
        "https://github.com/colddsam/Aether/releases/download/v0.1.0/aether-android-arm64.tar.gz",
    });
    expect(android.category).toBe("runtime-bundle");
    expect(android.platform).toBeNull();
  });

  it("handles an empty assets[] array honestly without inventing editor download URLs", () => {
    const raw: GitHubReleaseRaw = {
      tag_name: "v0.1.0",
      name: "Aether Engine v0.1.0",
      published_at: "2026-12-29T04:17:20Z",
      html_url: "https://github.com/colddsam/Aether/releases/tag/v0.1.0",
      assets: [],
      body: `## v0.1.0\n\n### Highlights\n\n- **Core Foundation**\n\n### Known Limitations\n\n- Exported Android .apk packages use debug signing only;\n  mobile touch controls are not yet implemented.\n- Script debugging does not yet support breakpoints.\n`,
    };

    const parsed = parseGitHubRelease(raw);
    expect(parsed.assets).toHaveLength(0);
    expect(parsed.editorMatches.windows).toHaveLength(0);
    expect(parsed.editorMatches.linux).toHaveLength(0);
    expect(parsed.editorMatches.macos).toHaveLength(0);
    expect(parsed.sourceArchives).toHaveLength(2);
    expect(parsed.sourceArchives[0].label).toContain("Source code");
    expect(parsed.knownLimitations).toHaveLength(2);
    expect(parsed.knownLimitations[0]).toContain("debug signing only");
  });

  it("handles live asset matches, rate limiting, and stale cache fallback", async () => {
    const payload: GitHubReleaseRaw = {
      tag_name: "v0.1.0",
      name: "Aether Engine v0.1.0",
      published_at: "2026-12-29T04:17:20Z",
      html_url: "https://github.com/colddsam/Aether/releases/tag/v0.1.0",
      body: "### Known Limitations\n- High-speed small physics bodies may tunnel through thin colliders.",
      assets: [
        {
          name: "aether-windows-x86_64.zip",
          size: 41_943_040,
          browser_download_url:
            "https://github.com/colddsam/Aether/releases/download/v0.1.0/aether-windows-x86_64.zip",
        },
        {
          name: "aether-webgpu.tar.gz",
          size: 5_242_880,
          browser_download_url:
            "https://github.com/colddsam/Aether/releases/download/v0.1.0/aether-webgpu.tar.gz",
        },
      ],
    };

    const okFetch = (async () =>
      new Response(JSON.stringify(payload), {
        status: 200,
        headers: { "content-type": "application/json" },
      })) as unknown as typeof fetch;

    const first = await getLatestRelease(okFetch);
    expect(first.status).toBe("ok");
    expect(first.release?.editorMatches.windows).toHaveLength(1);
    expect(first.release?.editorMatches.linux).toHaveLength(0);
    expect(first.release?.runtimeBundles).toHaveLength(1);

    const rateLimitFetch = (async () =>
      new Response("rate limit exceeded", {
        status: 403,
        headers: { "x-ratelimit-remaining": "0" },
      })) as unknown as typeof fetch;

    const stale = await getLatestRelease(rateLimitFetch);
    expect(stale.status).toBe("stale_cache");
    expect(stale.release?.tagName).toBe("v0.1.0");

    resetReleaseMemoryCacheForTests();
    const uncachedRateLimit = await getLatestRelease(rateLimitFetch);
    expect(uncachedRateLimit.status).toBe("rate_limited");
    expect(uncachedRateLimit.release).toBeNull();
  });

  it("formats byte sizes and extracts markdown bullets cleanly", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(1536)).toBe("2 KB");
    expect(formatBytes(10 * 1024 * 1024)).toBe("10.0 MB");

    const bullets = extractMarkdownBullets(
      "### Known Limitations\n\n- First limitation\n  continues on second line.\n- Second [link](https://example.com) limitation.\n\n---\n",
      "Known Limitations"
    );
    expect(bullets).toEqual([
      "First limitation continues on second line.",
      "Second link limitation.",
    ]);
  });
});
