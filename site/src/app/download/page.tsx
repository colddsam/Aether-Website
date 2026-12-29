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
import { HostReadinessAdvisor } from "@/components/HostReadinessAdvisor";
import { PlatformDownloadSelector } from "@/components/PlatformDownloadSelector";
import { SourceBadgeLink } from "@/components/SourceBadgeLink";
import {
  GAME_EXPORT_TARGETS,
  KNOWN_LIMITATIONS_V010,
} from "@/data/engine-facts";
import { REPO_RELEASES_URL, REPO_URL } from "@/lib/constants";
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

export default async function DownloadPage() {
  const result = await getLatestRelease();
  const release = result.release;

  return (
    <div>
      {/* Clean Header + Live Release Status */}
      <section className="border-b border-line-subtle">
        <div className="mx-auto max-w-[1260px] px-4 py-12 sm:px-6">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                Download Aether Engine
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                Editor downloads are queried directly from the public GitHub
                Releases API (
                <code className="font-mono text-ink">
                  colddsam/Aether/releases/latest
                </code>
                ). Editor packages are strictly separated from target formats
                that Aether games can be exported to.
              </p>
            </div>

            <div className="rounded-lg border border-line bg-surface p-4 font-mono text-xs tabular-nums">
              <div className="flex items-center gap-2">
                {result.status === "ok" ? (
                  <>
                    <CheckCircle2
                      className="h-4 w-4 text-emerald"
                      aria-hidden="true"
                    />
                    <span className="font-semibold text-ink">
                      {release?.tagName} (Live GitHub Release)
                    </span>
                  </>
                ) : result.status === "stale_cache" ? (
                  <>
                    <Info className="h-4 w-4 text-amber" aria-hidden="true" />
                    <span className="font-semibold text-ink">
                      {release?.tagName} (Cached Snapshot)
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
              <div className="mt-2 flex items-center gap-4">
                <a
                  href={release?.htmlUrl ?? REPO_RELEASES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-accent hover:underline"
                >
                  <span>GitHub Release</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <Link
                  href="/releases"
                  className="text-ink-secondary hover:text-ink"
                >
                  Release History
                </Link>
              </div>
            </div>
          </div>

          {result.status !== "ok" && result.errorMessage ? (
            <div
              role="status"
              className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber/40 bg-amber-dim px-4 py-3 text-xs text-ink-secondary"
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
      <section className="mx-auto max-w-[1260px] px-4 py-12 sm:px-6">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-ink">
              Aether Editor & CLI Packages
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

        {release && release.runtimeBundles.length > 0 ? (
          <div className="mt-6 rounded-lg border border-line bg-surface p-5">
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
                    <div className="font-mono text-xs font-medium tabular-nums text-ink">
                      {bundle.name}{" "}
                      <span className="text-accent">
                        ({bundle.formattedSize})
                      </span>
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

      {/* 2. Build From Source + Interactive Host Toolchain Advisor */}
      <section
        id="build-from-source"
        className="border-y border-line-subtle bg-surface"
      >
        <div className="mx-auto max-w-[1260px] space-y-8 px-4 py-14 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="text-2xl font-semibold tracking-tight text-ink">
                Build & Run from Source
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                Building directly from the Cargo workspace with{" "}
                <strong className="text-ink">Rust 1.95+ (Edition 2024)</strong>{" "}
                works across Windows, Linux, macOS, and WebGPU browsers, giving
                you immediate access to{" "}
                <code className="font-mono text-ink">aether_editor</code>,{" "}
                <code className="font-mono text-ink">aether</code> CLI, bundled
                examples, and WGSL shaders.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/docs/getting-started/install-and-run"
                  className="inline-flex items-center gap-1.5 rounded border border-line-strong bg-canvas px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-raised"
                >
                  <BookOpen
                    className="h-3.5 w-3.5 text-accent"
                    aria-hidden="true"
                  />
                  <span>Install & Run Guide</span>
                </Link>
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded border border-line bg-canvas px-3.5 py-2 text-xs font-medium text-ink-secondary transition-colors hover:text-ink"
                >
                  <span>Browse Repository</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <CodeBlock
                title="Clone and launch native desktop editor"
                language="sh"
                code={SOURCE_BUILD_SNIPPET}
              />
            </div>
          </div>

          <HostReadinessAdvisor />
        </div>
      </section>

      {/* 3. Game Export Targets vs Editor Packages + Known Limitations */}
      <section className="mx-auto max-w-[1260px] px-4 py-14 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-xl font-semibold tracking-tight text-ink">
              Game Export Targets (Where Your Games Can Ship)
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
              Distinct from editor packages above: once the editor or{" "}
              <code className="font-mono text-ink">aether</code> CLI is running,
              you can export standalone player builds (
              <code className="font-mono text-ink">apps/aether_runtime</code>)
              to these seven targets:
            </p>

            <div className="mt-5 overflow-x-auto border-t border-line">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-line font-mono text-[11px] text-ink-muted">
                  <tr>
                    <th className="py-2.5 pr-4">Target ID</th>
                    <th className="px-4 py-2.5">Artifact</th>
                    <th className="py-2.5 pl-4">Host Toolchain & Caveats</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-subtle">
                  {GAME_EXPORT_TARGETS.map((target) => (
                    <tr key={target.id}>
                      <td className="whitespace-nowrap py-2.5 pr-4 font-mono text-accent">
                        {target.id}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2.5 text-ink">
                        {target.outputFormat}
                      </td>
                      <td className="py-2.5 pl-4 text-ink-secondary">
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

          <div className="lg:col-span-5">
            <div className="rounded-lg border border-amber/40 bg-amber-dim p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                <span>v0.1.0 Known Limitations</span>
              </div>
              <p className="mt-1.5 text-xs text-ink-secondary">
                Disclosed in{" "}
                <code className="font-mono text-ink">RELEASE.md</code>{" "}
                (2026-12-29):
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
