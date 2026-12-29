import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Download,
  Terminal,
  Workflow,
} from "lucide-react";
import { HeroEntrance } from "@/components/HeroEntrance";
import { InteractiveEditorSchematic } from "@/components/InteractiveEditorSchematic";
import { RendererTierTabs } from "@/components/RendererTierTabs";
import { RhaiScriptPlayground } from "@/components/RhaiScriptPlayground";
import { SourceBadgeLink } from "@/components/SourceBadgeLink";
import {
  FEATURE_GROUPS,
  GAME_EXPORT_TARGETS,
  KNOWN_LIMITATIONS_V010,
} from "@/data/engine-facts";
import { WORKFLOW_BLUEPRINTS } from "@/data/workflows";
import { ENGINE_BASELINE, REPO_URL } from "@/lib/constants";
import { getLatestRelease } from "@/lib/releases";

export default async function HomePage() {
  const latestResult = await getLatestRelease();
  const release = latestResult.release;
  const binaryAssetCount =
    release?.assets.filter((a) => a.category === "editor-bundle").length ?? 0;

  return (
    <div>
      {/* 1. First Screen: Asymmetric Workstation Hero (One Authored Entrance) */}
      <section className="border-b border-line-subtle">
        <HeroEntrance>
          <div className="mx-auto max-w-[1260px] px-4 py-14 sm:px-6 lg:py-20">
            <div className="grid items-start gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <div
                  data-hero-item
                  className="inline-flex flex-wrap items-center gap-2 rounded border border-line bg-surface px-2.5 py-1 font-mono text-xs tabular-nums text-ink-secondary"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  <span>
                    {release
                      ? `${release.tagName} (${release.formattedDate})`
                      : `${ENGINE_BASELINE.documentedRelease} (MIT)`}
                  </span>
                  <Link
                    href="/releases"
                    className="text-accent underline-offset-4 hover:underline"
                  >
                    Changelog
                  </Link>
                </div>

                <h1
                  data-hero-item
                  className="mt-5 text-3xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-4xl lg:text-[44px]"
                >
                  Modular Rust game engine and 3D workstation on wgpu.
                </h1>

                <p
                  data-hero-item
                  className="mt-4 max-w-[62ch] text-base leading-relaxed text-ink-secondary"
                >
                  Aether Engine pairs an archetype ECS and command-bus editor
                  with an integrated BMesh 3D Studio, a three-tier GPU-driven
                  renderer, XPBD physics, spatial audio, live Rhai scripting,
                  virtual-device soak testing, and an opt-in local MCP server.
                </p>

                <div
                  data-hero-item
                  className="mt-7 flex flex-wrap items-center gap-3"
                >
                  <Link
                    href="/download"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-strong"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>Download Aether</span>
                  </Link>
                  <Link
                    href="/docs"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded border border-line-strong bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-raised"
                  >
                    <BookOpen
                      className="h-4 w-4 text-accent"
                      aria-hidden="true"
                    />
                    <span>Read Documentation</span>
                  </Link>
                </div>

                <dl
                  data-hero-item
                  className="mt-9 grid grid-cols-3 gap-4 border-t border-line-subtle pt-6 font-mono text-xs tabular-nums"
                >
                  <div>
                    <dt className="text-ink-muted">Toolchain</dt>
                    <dd className="mt-1 text-ink">
                      Rust {ENGINE_BASELINE.rustVersion}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">Graphics</dt>
                    <dd className="mt-1 text-ink">wgpu 30 + WGSL</dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">License</dt>
                    <dd className="mt-1 text-ink">MIT (Local-first)</dd>
                  </div>
                </dl>
              </div>

              <div data-hero-item className="lg:col-span-7">
                <InteractiveEditorSchematic />
              </div>
            </div>
          </div>
        </HeroEntrance>
      </section>

      {/* 2. Interactive Architecture Workflows Bridge (n8n-Style Blueprints) */}
      <section className="border-b border-line-subtle bg-surface">
        <div className="mx-auto max-w-[1260px] px-4 py-16 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                Trace every engine pipeline on an interactive node canvas.
              </h2>
              <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-ink-secondary">
                Direct mutation methods on{" "}
                <code className="font-mono text-ink">Scene</code> are private to{" "}
                <code className="font-mono text-ink">aether_core</code>. Open the
                Workflow Studio to drag nodes, step live signals across the{" "}
                <code className="font-mono text-ink">CommandBus</code>, inspect
                shader and physics payloads, and jump straight into each
                documentation chapter.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/workflows"
                  className="inline-flex min-h-[40px] items-center gap-2 rounded bg-accent px-4 py-2 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-strong"
                >
                  <Workflow className="h-4 w-4" aria-hidden="true" />
                  <span>Open Interactive Workflow Studio</span>
                </Link>
                <SourceBadgeLink label="ARCHITECTURE.md" path="ARCHITECTURE.md" />
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="divide-y divide-line border-y border-line">
                {WORKFLOW_BLUEPRINTS.map((bp, i) => (
                  <Link
                    key={bp.id}
                    href={`/workflows?preset=${bp.id}`}
                    className="group flex items-center justify-between gap-4 py-3.5 transition-colors hover:bg-raised/60 sm:px-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono text-xs tabular-nums text-ink-muted">
                          {i + 1}.
                        </span>
                        <span className="text-sm font-semibold text-ink group-hover:text-accent">
                          {bp.title}
                        </span>
                      </div>
                      <p className="mt-1 pl-6 text-xs text-ink-secondary">
                        {bp.summary}
                      </p>
                    </div>
                    <span className="hidden shrink-0 rounded border border-line bg-canvas px-2.5 py-1 font-mono text-[11px] tabular-nums text-accent sm:inline-block">
                      {bp.nodes.length} nodes
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Core Technical Differentiation: 3D Studio, Tiered wgpu Renderer & Live Rhai */}
      <section className="border-b border-line-subtle">
        <div className="mx-auto max-w-[1260px] space-y-20 px-4 py-16 sm:px-6">
          {/* Split 1: Tiered Renderer */}
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                Three hardware render tiers from WebGPU browsers to ReSTIR GI.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                At startup,{" "}
                <code className="font-mono text-ink">aether_render</code> probes{" "}
                <code className="font-mono text-ink">wgpu::Adapter</code>{" "}
                capabilities and configures Tier 0, Tier 1, or Tier 2—performing
                zero <code className="font-mono text-ink">Vec</code> heap
                allocations inside{" "}
                <code className="font-mono text-ink">render_frame()</code> and
                validating every WGSL shader at test time with{" "}
                <code className="font-mono text-ink">naga</code>.
              </p>
              <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 font-mono text-xs tabular-nums">
                <div>
                  <dt className="text-ink-muted">Meshlet Bounds</dt>
                  <dd className="mt-1 text-ink">64 verts / 124 tris</dd>
                </div>
                <div>
                  <dt className="text-ink-muted">Visibility Target</dt>
                  <dd className="mt-1 text-ink">Rg32Uint packed IDs</dd>
                </div>
                <div>
                  <dt className="text-ink-muted">3DGS Import</dt>
                  <dd className="mt-1 text-ink">.ply & .splat captures</dd>
                </div>
                <div>
                  <dt className="text-ink-muted">Frame Loop Heap</dt>
                  <dd className="mt-1 text-ink">0 Vec allocs/frame</dd>
                </div>
              </dl>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/features/gpu-renderer"
                  className="rounded border border-line-strong bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-raised"
                >
                  Renderer Specification
                </Link>
                <Link
                  href="/workflows?preset=render-graph"
                  className="font-mono text-xs text-accent underline-offset-4 hover:underline"
                >
                  Trace RenderGraph workflow
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <RendererTierTabs />
            </div>
          </div>

          {/* Split 2: Gameplay Simulation & Live Bundled Rhai Scripts */}
          <div className="grid gap-10 border-t border-line-subtle pt-16 lg:grid-cols-12 lg:items-start">
            <div className="order-2 lg:order-1 lg:col-span-7">
              <RhaiScriptPlayground />
            </div>

            <div className="order-1 lg:order-2 lg:col-span-5">
              <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                60 Hz XPBD simulation, lock-free 3D audio, and live Rhai scripts.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                Step Play-in-Editor frame-by-frame in 1/60&nbsp;s increments or
                edit scripts while the game runs. Stopping restores entity
                transforms while keeping your saved Rhai or visual logic edits.
              </p>
              <ul className="mt-5 space-y-3 border-t border-line pt-5 text-sm text-ink-secondary">
                <li>
                  <strong className="text-ink">Arena BMesh 3D Studio:</strong>{" "}
                  Model, sculpt with dynamic BVH symmetry, unwrap UVs, compile
                  PBR node graphs to WGSL, and export{" "}
                  <code className="font-mono text-xs text-ink">.glb</code> files
                  in place.
                </li>
                <li>
                  <strong className="text-ink">Unified XPBD & Audio:</strong>{" "}
                  Rigid and cloth/jelly soft bodies, automatic convex
                  decomposition, and an{" "}
                  <code className="font-mono text-xs text-ink">rtrb</code>{" "}
                  lock-free SPSC spatial mixer with procedural synth presets.
                </li>
                <li>
                  <strong className="text-ink">17 Local MCP Tools:</strong>{" "}
                  Automate modeling, viewport PNG captures, and VM soak tests
                  over <code className="font-mono text-xs text-ink">--mcp-stdio</code>{" "}
                  or loopback{" "}
                  <code className="font-mono text-xs text-ink">127.0.0.1:7878/mcp</code>.
                </li>
              </ul>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/docs/getting-started/first-scene"
                  className="rounded border border-line-strong bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-raised"
                >
                  Walk Through Coin Hunt
                </Link>
                <Link
                  href="/features/3d-studio"
                  className="font-mono text-xs text-accent underline-offset-4 hover:underline"
                >
                  Explore 3D Studio
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Scene-to-Build Pipeline & Game Export Matrix */}
      <section className="border-b border-line-subtle bg-surface">
        <div className="mx-auto max-w-[1260px] px-4 py-16 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                Cook standalone .aetherpak builds and soak-test virtual devices.
              </h2>
              <p className="mt-2 text-sm text-ink-secondary">
                Exported games link{" "}
                <code className="font-mono text-ink">apps/aether_runtime</code>—stripping
                editor UI, 3D Studio, and MCP server crates—and verify FPS, P99
                frame time, and memory across QEMU, Android Emulator, and
                Playwright WebGPU profiles.
              </p>
            </div>
            <Link
              href="/docs/reference/cli"
              className="font-mono text-xs font-medium text-accent underline-offset-4 hover:underline"
            >
              Open interactive CLI builder
            </Link>
          </div>

          {/* Open Architectural Export Ledger (Zero Nested Boxes) */}
          <div className="mt-8 overflow-x-auto border-t border-line">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-line font-mono text-[11px] text-ink-muted">
                <tr>
                  <th className="py-3 pr-4">Export Target (--target)</th>
                  <th className="px-4 py-3">Player Output</th>
                  <th className="px-4 py-3">Host Requirements</th>
                  <th className="py-3 pl-4">Qualification & Caveats</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-subtle">
                {GAME_EXPORT_TARGETS.map((t) => (
                  <tr key={t.id}>
                    <td className="whitespace-nowrap py-3 pr-4 font-mono font-medium text-accent">
                      {t.id}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-ink">
                      {t.outputFormat}
                    </td>
                    <td className="px-4 py-3 text-ink-secondary">
                      {t.hostRequirements}
                    </td>
                    <td className="py-3 pl-4 text-ink-secondary">
                      {t.hasCaveat ? (
                        <span className="text-amber">{t.statusNote}</span>
                      ) : (
                        t.statusNote
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 5. Subsystem Directory & Live Release / Limitations Ledger */}
      <section className="mx-auto max-w-[1260px] px-4 py-16 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-2xl font-semibold tracking-tight text-ink">
              Seven modular subsystems
            </h2>
            <div className="mt-5 divide-y divide-line border-y border-line">
              {FEATURE_GROUPS.map((group) => (
                <Link
                  key={group.slug}
                  href={`/features/${group.slug}`}
                  className="group flex flex-col justify-between gap-2 py-4 transition-colors hover:bg-surface/70 sm:flex-row sm:items-center sm:px-2"
                >
                  <div>
                    <div className="text-sm font-semibold text-ink group-hover:text-accent">
                      {group.shortTitle}
                    </div>
                    <p className="mt-0.5 text-xs text-ink-secondary">
                      {group.summary}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-ink-muted">
                    {group.crateNames.join(", ")}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-8 lg:col-span-5">
            <div className="rounded-lg border border-line-strong bg-surface p-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-semibold text-ink">
                  {release ? release.title : "Aether Engine v0.1.0"}
                </h3>
                <span className="rounded border border-line bg-canvas px-2 py-0.5 font-mono text-[11px] text-ink-secondary">
                  {latestResult.status === "ok" ? "Live GitHub API" : "Releases"}
                </span>
              </div>
              <p className="mt-1 font-mono text-xs tabular-nums text-ink-muted">
                {release
                  ? `Tag ${release.tagName} · ${release.formattedDate} · ${binaryAssetCount} attached desktop binary ${
                      binaryAssetCount === 1 ? "archive" : "archives"
                    }`
                  : "Inspect release tags on GitHub or build from source."}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-ink-secondary">
                {binaryAssetCount > 0
                  ? "Verified prebuilt desktop archives are attached to this release."
                  : "No prebuilt desktop binary archives are currently attached to this release tag on GitHub. Compile the native or WebGPU editor directly from source with Rust 1.95+."}
              </p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                <Link
                  href="/download"
                  className="inline-flex items-center gap-1.5 rounded bg-accent px-3.5 py-2 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-strong"
                >
                  <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {binaryAssetCount > 0
                      ? "Download Packages"
                      : "Download & Source Build"}
                  </span>
                </Link>
                <a
                  href={release?.htmlUrl ?? REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded border border-line bg-raised px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-line-strong"
                >
                  <span>GitHub Release</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="border-t border-line pt-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                <span>Disclosed v0.1.0 Limitations</span>
              </div>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink-secondary">
                {KNOWN_LIMITATIONS_V010.map((item) => (
                  <li key={item.id}>
                    <strong className="text-ink">{item.area}:</strong>{" "}
                    {item.summary}
                  </li>
                ))}
              </ul>
              <div className="mt-4">
                <Link
                  href="/docs/troubleshooting/known-limitations"
                  className="font-mono text-xs font-medium text-amber underline-offset-4 hover:underline"
                >
                  Compatibility & troubleshooting guide
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
