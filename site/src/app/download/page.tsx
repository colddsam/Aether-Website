import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Info,
} from "lucide-react";
import { CodeBlock } from "@/components/CodeBlock";
import { PlatformDownloadSelector } from "@/components/PlatformDownloadSelector";
import { SourceBadgeLink } from "@/components/SourceBadgeLink";
import {
  GAME_EXPORT_TARGETS,
  KNOWN_LIMITATIONS_V010,
} from "@/data/engine-facts";
import { ENGINE_BASELINE, REPO_RELEASES_URL, REPO_URL } from "@/lib/constants";
import { getLatestRelease } from "@/lib/releases";

export const metadata: Metadata = {
  title: "Download Aether Engine",
  description:
    "Download verified Aether Engine desktop editor packages from GitHub Releases or build the native and WebGPU editor from source with Rust 1.95+.",
};

const SOURCE_BUILD_SNIPPET = `# 1. Clone the Aether Engine workspace
git clone https://github.com/colddsam/Aether.git
cd Aether

# 2. Build and launch the native desktop editor (Rust 1.95+)
cargo run --release -p aether_editor

# Optional: Open the bundled Coin Hunt example directly
cargo run --release -p aether_editor -- examples/coin_hunt.aether`;

const LINUX_DEPS_SNIPPET = `sudo apt-get update
sudo apt-get install -y --no-install-recommends \\
  libasound2-dev libudev-dev pkg-config libxkbcommon-dev \\
  libwayland-dev libx11-dev libvulkan-dev`;

const WEBGPU_EDITOR_SNIPPET = `rustup target add wasm32-unknown-unknown
cargo install trunk

cd apps/aether_editor
trunk serve --release`;

export default async function DownloadPage() {
  const result = await getLatestRelease();
  const release = result.release;

  return (
    <div>
      {/* Header + Live Release Status Bar */}
      <section className="border-b border-line-subtle bg-workstation-grid">
        <div className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-mono text-xs text-accent">
                Verified Release Distribution & Source Builds
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                Download Aether Engine
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-secondary">
                Editor downloads below are queried directly from the public
                GitHub Releases API (
                <code className="font-mono text-ink">
                  colddsam/Aether/releases/latest
                </code>
                ). Editor packages are strictly separated from target formats
                that Aether games can be exported to.
              </p>
            </div>

            <div className="rounded-md border border-line bg-surface p-4 font-mono text-xs">
              <div className="flex items-center gap-2">
                {result.status === "ok" ? (
                  <>
                    <CheckCircle2
                      className="h-4 w-4 text-emerald"
                      aria-hidden="true"
                    />
                    <span className="font-semibold text-ink">
                      {release?.tagName} · Live GitHub Release
                    </span>
                  </>
                ) : result.status === "stale_cache" ? (
                  <>
                    <Info className="h-4 w-4 text-amber" aria-hidden="true" />
                    <span className="font-semibold text-ink">
                      {release?.tagName} · Cached Snapshot
                    </span>
                  </>
                ) : (
                  <>
                    <AlertTriangle
                      className="h-4 w-4 text-amber"
                      aria-hidden="true"
                    />
                    <span className="font-semibold text-ink">
                      API Status: {result.status.replace("_", " ")}
                    </span>
                  </>
                )}
              </div>
              <div className="mt-1.5 text-ink-muted">
                {release
                  ? `Published ${release.formattedDate} · ${release.assets.length} attached binary assets`
                  : "Unable to verify live release metadata right now"}
              </div>
              <div className="mt-2 flex items-center gap-3">
                <a
                  href={release?.htmlUrl ?? REPO_RELEASES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-accent hover:underline"
                >
                  <span>GitHub Release Page</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <Link href="/releases" className="text-ink-secondary hover:text-ink">
                  All Releases
                </Link>
              </div>
            </div>
          </div>

          {/* API Rate-limit / Error / Stale Banner when applicable */}
          {result.status !== "ok" && result.errorMessage ? (
            <div
              role="status"
              className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-md border border-amber/40 bg-amber-dim px-4 py-3 text-xs text-ink-secondary"
            >
              <div>
                <strong className="font-medium text-amber">
                  GitHub API notice:
                </strong>{" "}
                {result.errorMessage}
                {result.cachedAt
                  ? ` (Cached at ${new Date(result.cachedAt).toUTCString()})`
                  : ""}
              </div>
              <a
                href={REPO_RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono font-medium text-amber underline-offset-4 hover:underline"
              >
                <span>Open GitHub Releases directly</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          ) : null}
        </div>
      </section>

      {/* 1. Desktop Editor Packages Selector */}
      <section className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-ink">
              1. Aether Editor & CLI Packages
            </h2>
            <p className="mt-1 text-xs text-ink-secondary">
              Desktop release archives bundle{" "}
              <code className="font-mono text-ink">aether_editor</code>,{" "}
              <code className="font-mono text-ink">aether_runtime</code>, and{" "}
              <code className="font-mono text-ink">aether_cli</code>.
            </p>
          </div>
          <SourceBadgeLink label="RELEASE.md" path="RELEASE.md" />
        </div>

        <PlatformDownloadSelector
          release={release}
          releasesPageUrl={result.releasesPageUrl}
        />

        {/* If any non-editor runtime bundles or checksums are attached, show them separately */}
        {release && release.runtimeBundles.length > 0 ? (
          <div className="mt-6 rounded-md border border-line bg-surface p-5">
            <h3 className="text-sm font-semibold text-ink">
              Attached Runtime-Only Artifacts (Not Desktop Editor Installers)
            </h3>
            <p className="mt-1 text-xs text-ink-secondary">
              These packages contain compiled player runtime libraries (
              <code className="font-mono text-ink">aether_runtime</code>) rather
              than the interactive editor.
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {release.runtimeBundles.map((bundle) => (
                <div
                  key={bundle.downloadUrl}
                  className="flex items-center justify-between gap-3 rounded border border-line bg-canvas p-3"
                >
                  <div>
                    <div className="font-mono text-xs font-medium text-ink">
                      {bundle.name}{" "}
                      <span className="text-accent">({bundle.formattedSize})</span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-ink-muted">
                      {bundle.contentsNote}
                    </div>
                  </div>
                  <a
                    href={bundle.downloadUrl}
                    className="shrink-0 rounded border border-line-strong bg-surface px-2.5 py-1.5 font-mono text-xs text-ink hover:bg-raised"
                  >
                    Download
                  </a>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {/* 2. Build From Source (Canonical Path) */}
      <section
        id="build-from-source"
        className="border-y border-line-subtle bg-surface"
      >
        <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs text-accent">
                Canonical Developer Setup · Rust {ENGINE_BASELINE.rustVersion}
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
                2. Build & Run from Source
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                Building directly from the Cargo workspace works across Windows,
                Linux, macOS, and WebGPU browsers, giving you full access to{" "}
                <code className="font-mono text-ink">aether_editor</code>,{" "}
                <code className="font-mono text-ink">aether</code> CLI, bundled
                examples, and WGSL shaders.
              </p>

              <dl className="mt-6 space-y-3 border-t border-line pt-4 text-xs">
                <div>
                  <dt className="font-mono font-medium text-ink">
                    Required Rust Toolchain
                  </dt>
                  <dd className="mt-0.5 text-ink-secondary">
                    Rust <strong>1.95+</strong> (Edition 2024, Cargo resolver v3).
                  </dd>
                </div>
                <div>
                  <dt className="font-mono font-medium text-ink">
                    Graphics Driver
                  </dt>
                  <dd className="mt-0.5 text-ink-secondary">
                    DirectX 12 / Vulkan (Windows), Vulkan (Linux), Metal (macOS),
                    or a WebGPU-enabled browser for the Trunk web build.
                  </dd>
                </div>
                <div>
                  <dt className="font-mono font-medium text-ink">
                    Web Build Note
                  </dt>
                  <dd className="mt-0.5 text-ink-secondary">
                    The browser WebGPU build runs the dockable editor and 3D
                    Studio in-tab, but omits the native MCP server and CLI
                    export/VM subprocess runners.
                  </dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/docs/getting-started/requirements"
                  className="inline-flex items-center gap-1.5 rounded border border-line-strong bg-canvas px-3.5 py-2 text-xs font-medium text-ink hover:bg-raised"
                >
                  <BookOpen className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>Full Requirements Guide</span>
                </Link>
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded border border-line bg-canvas px-3.5 py-2 text-xs font-medium text-ink-secondary hover:text-ink"
                >
                  <span>Browse Repository</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-7">
              <CodeBlock
                title="Build and run native desktop editor"
                language="sh"
                code={SOURCE_BUILD_SNIPPET}
              />
              <div className="grid gap-4 md:grid-cols-2">
                <CodeBlock
                  title="Linux (Ubuntu/Debian) dev headers"
                  language="sh"
                  code={LINUX_DEPS_SNIPPET}
                />
                <CodeBlock
                  title="Optional: Browser WebGPU editor"
                  language="sh"
                  code={WEBGPU_EDITOR_SNIPPET}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Separate Section: Game Export Targets vs Editor Packages + Known Limitations */}
      <section className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-xl font-semibold tracking-tight text-ink">
              3. Game Export Targets (Where Your Games Can Ship)
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
              Do not confuse editor packages above with game export targets. Once
              the editor or <code className="font-mono text-ink">aether</code>{" "}
              CLI is running, you can export standalone player builds (
              <code className="font-mono text-ink">apps/aether_runtime</code>) to
              these seven targets:
            </p>

            <div className="mt-4 overflow-hidden rounded-md border border-line bg-surface">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-line bg-canvas font-mono text-[11px] text-ink-muted">
                    <tr>
                      <th className="px-4 py-2.5">Target ID</th>
                      <th className="px-4 py-2.5">Artifact</th>
                      <th className="px-4 py-2.5">Host Toolchain & Caveats</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line-subtle">
                    {GAME_EXPORT_TARGETS.map((target) => (
                      <tr key={target.id}>
                        <td className="whitespace-nowrap px-4 py-2.5 font-mono text-accent">
                          {target.id}
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 text-ink">
                          {target.outputFormat}
                        </td>
                        <td className="px-4 py-2.5 text-ink-secondary">
                          <div>{target.hostRequirements}</div>
                          {target.hasCaveat ? (
                            <div className="mt-0.5 text-amber">
                              Caveat: {target.statusNote}
                            </div>
                          ) : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-md border border-amber/40 bg-amber-dim p-5">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold text-amber">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                <span>v0.1.0 Known Limitations & Platform Caveats</span>
              </div>
              <p className="mt-2 text-xs text-ink-secondary">
                Verified from <code className="font-mono text-ink">RELEASE.md</code>{" "}
                (dated 2026-12-29):
              </p>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-ink-secondary">
                {(release && release.knownLimitations.length > 0
                  ? release.knownLimitations
                  : KNOWN_LIMITATIONS_V010.map((k) => k.summary)
                ).map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 border-t border-amber/20 pt-3">
                <Link
                  href="/docs/troubleshooting/known-limitations"
                  className="font-mono text-xs font-medium text-amber underline-offset-4 hover:underline"
                >
                  Troubleshooting & platform notes in Docs
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
