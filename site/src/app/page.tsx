import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Download,
  Layers,
  Terminal,
} from "lucide-react";
import { CodeBlock } from "@/components/CodeBlock";
import { InteractiveEditorSchematic } from "@/components/InteractiveEditorSchematic";
import { RendererTierTabs } from "@/components/RendererTierTabs";
import { SourceBadgeLink } from "@/components/SourceBadgeLink";
import {
  FEATURE_GROUPS,
  GAME_EXPORT_TARGETS,
  KNOWN_LIMITATIONS_V010,
  MCP_TOOL_FAMILIES,
  VM_DEVICE_PROFILES,
} from "@/data/engine-facts";
import { ENGINE_BASELINE, REPO_URL } from "@/lib/constants";
import { getLatestRelease } from "@/lib/releases";

const PLAYER_RHAI_PREVIEW = `// Verified from examples/scripts/Player.rhai (hot-reloads in <5 ms on save)
let speed = 5.0;
let jump = 5.5;
let score = 0;

fn on_fixed_update(dt) {
    let go = vec3(input.axis("horizontal"), 0, -input.axis("vertical"));
    let velocity = go.normalize() * this.speed;
    if input.is_key_down("space") && entity.is_grounded() {
        velocity.y = this.jump;
        audio.play_synth("jump", entity.get_position());
    }
    entity.walk(velocity);
}

fn on_collision_enter(hit) {
    if hit.other.exists() && hit.other.name.starts_with("Coin") {
        this.score += 1;
        audio.play_synth("pickup", hit.point);
        scene.despawn(hit.other);
    }
}`;

export default async function HomePage() {
  const latestResult = await getLatestRelease();
  const release = latestResult.release;
  const binaryAssetCount =
    release?.assets.filter((a) => a.category === "editor-bundle").length ?? 0;

  return (
    <div>
      {/* 1. Asymmetric Technical Hero */}
      <section className="border-b border-line-subtle bg-workstation-grid">
        <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6 lg:py-20">
          <div className="grid items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="inline-flex flex-wrap items-center gap-2 rounded border border-line bg-surface px-2.5 py-1 font-mono text-xs text-ink-secondary">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                <span>
                  {release
                    ? `${release.tagName} · ${release.formattedDate}`
                    : `${ENGINE_BASELINE.documentedRelease} · MIT Open Source`}
                </span>
                <Link
                  href="/releases"
                  className="text-accent underline-offset-4 hover:underline"
                >
                  Release notes
                </Link>
              </div>

              <h1 className="mt-5 text-3xl font-semibold leading-[1.12] tracking-tight text-ink sm:text-4xl lg:text-[42px]">
                A modular Rust game engine and 3D workstation built on wgpu.
              </h1>

              <p className="mt-4 text-base leading-relaxed text-ink-secondary">
                Aether Engine combines an archetype ECS and command-bus editor
                with a built-in BMesh 3D Studio, a three-tier GPU-driven
                renderer, XPBD physics, spatial audio, live Rhai scripting,
                virtual-device soak testing, and an opt-in local MCP server.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/download"
                  className="inline-flex items-center gap-2 rounded bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-accent-strong"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download Aether</span>
                </Link>
                <Link
                  href="/docs"
                  className="inline-flex items-center gap-2 rounded border border-line-strong bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-raised"
                >
                  <BookOpen className="h-4 w-4 text-accent" aria-hidden="true" />
                  <span>Explore Documentation</span>
                </Link>
              </div>

              <dl className="mt-8 grid grid-cols-2 gap-3 border-t border-line-subtle pt-6 font-mono text-xs sm:grid-cols-3">
                <div>
                  <dt className="text-ink-muted">Toolchain</dt>
                  <dd className="mt-0.5 text-ink">
                    Rust {ENGINE_BASELINE.rustVersion} ({ENGINE_BASELINE.rustEdition})
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-muted">Graphics</dt>
                  <dd className="mt-0.5 text-ink">
                    {ENGINE_BASELINE.graphicsStack}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-muted">License</dt>
                  <dd className="mt-0.5 text-ink">MIT · Local-first</dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-7">
              <InteractiveEditorSchematic />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Architectural Spine: Deterministic CommandBus Flow */}
      <section className="border-b border-line-subtle bg-surface">
        <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs text-accent">
                crates/aether_core · Architectural Invariant
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
                Every mutation crosses one serializable CommandBus.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                Direct mutation methods on <code className="font-mono text-ink">Scene</code>{" "}
                are private to <code className="font-mono text-ink">aether_core</code>.
                Viewport gizmos, BMesh modeling operations, gameplay scripts, and
                local MCP calls all dispatch typed{" "}
                <code className="font-mono text-ink">EngineCommand</code> values—keeping
                undo history, Play-in-Editor state snapshots, and{" "}
                <code className="font-mono text-ink">.aether</code> files consistent.
              </p>
              <div className="mt-4">
                <Link
                  href="/features/editor-and-ecs"
                  className="font-mono text-xs font-medium text-accent underline-offset-4 hover:underline"
                >
                  Inspect ECS & Editor architecture
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8">
              <div className="grid gap-3 rounded-md border border-line bg-canvas p-4 sm:grid-cols-11 sm:items-center">
                <div className="space-y-2 sm:col-span-3">
                  <div className="rounded border border-line bg-surface px-3 py-2">
                    <div className="font-mono text-xs font-medium text-ink">
                      1. Manual UI (egui)
                    </div>
                    <div className="font-mono text-[11px] text-ink-muted">
                      Queues UiAction
                    </div>
                  </div>
                  <div className="rounded border border-line bg-surface px-3 py-2">
                    <div className="font-mono text-xs font-medium text-ink">
                      2. Headless CLI
                    </div>
                    <div className="font-mono text-[11px] text-ink-muted">
                      aether build / test
                    </div>
                  </div>
                  <div className="rounded border border-line bg-surface px-3 py-2">
                    <div className="font-mono text-xs font-medium text-ink">
                      3. Native MCP
                    </div>
                    <div className="font-mono text-[11px] text-ink-muted">
                      17 local JSON-RPC tools
                    </div>
                  </div>
                </div>

                <div
                  aria-hidden="true"
                  className="text-center font-mono text-xs text-accent sm:col-span-1"
                >
                  ──▶
                </div>

                <div className="rounded border border-accent/50 bg-surface p-3.5 sm:col-span-4">
                  <div className="font-mono text-xs font-semibold text-accent">
                    aether_core::CommandBus
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                    Executes single <code className="font-mono text-ink">EngineCommand</code>{" "}
                    or atomic <code className="font-mono text-ink">Batch</code>{" "}
                    transactions tagged with <code className="font-mono text-ink">CommandSource</code>.
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono text-[10px] text-ink-muted">
                    <span className="rounded bg-canvas px-1.5 py-0.5">
                      Undo / Redo stack
                    </span>
                    <span className="rounded bg-canvas px-1.5 py-0.5">
                      Revision u64
                    </span>
                  </div>
                </div>

                <div
                  aria-hidden="true"
                  className="text-center font-mono text-xs text-accent sm:col-span-1"
                >
                  ──▶
                </div>

                <div className="space-y-2 sm:col-span-2">
                  <div className="rounded border border-line bg-surface px-3 py-2">
                    <div className="font-mono text-xs font-medium text-ink">
                      hecs ECS
                    </div>
                    <div className="font-mono text-[10px] text-ink-muted">
                      Archetypes
                    </div>
                  </div>
                  <div className="rounded border border-line bg-surface px-3 py-2">
                    <div className="font-mono text-xs font-medium text-ink">
                      .aether
                    </div>
                    <div className="font-mono text-[10px] text-ink-muted">
                      Scene JSON
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Asymmetric Engineering Narrative: 3D Studio + Tiered Renderer */}
      <section className="border-b border-line-subtle">
        <div className="mx-auto max-w-[1240px] space-y-16 px-4 py-16 sm:px-6">
          {/* Split A: Built-in 3D Studio */}
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs text-accent">
                crates/aether_dcc · Built-in 3D Studio
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
                Model BMesh geometry, sculpt, unwrap UVs, and compile PBR shader
                graphs in place.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                Instead of bouncing placeholder geometry through external
                packages, switch the dock into Studio Mode. Topology lives in{" "}
                <code className="font-mono text-ink">slotmap::SlotMap</code>{" "}
                generational arenas validated by atomic Euler operators, while
                PBR material DAGs compile topologically into live WGSL pipelines.
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-ink-secondary">
                <li className="flex gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <span>
                    Modal Edit Mode: extrude (<code className="font-mono text-ink">E</code>),
                    inset (<code className="font-mono text-ink">I</code>), bevel (
                    <code className="font-mono text-ink">Ctrl+B</code>), loop cut (
                    <code className="font-mono text-ink">Ctrl+R</code>), axis locks, and exact
                    numeric entry.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <span>
                    BVH-accelerated sculpting with partial dirty GPU vertex
                    uploads and <code className="font-mono text-ink">O(changed_verts)</code>{" "}
                    per-stroke undo.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <span>
                    Non-overwriting binary <code className="font-mono text-ink">.glb</code>{" "}
                    export into <code className="font-mono text-ink">exports/</code>{" "}
                    beside your saved scene.
                  </span>
                </li>
              </ul>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/features/3d-studio"
                  className="rounded border border-line-strong bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:bg-raised"
                >
                  3D Studio Deep Dive
                </Link>
                <SourceBadgeLink label="DCC_SPEC.md" path="DCC_SPEC.md" />
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-md border border-line bg-surface">
                <div className="flex items-center justify-between border-b border-line bg-canvas px-4 py-2.5">
                  <span className="font-mono text-xs font-medium text-ink">
                    Studio Mode Pipeline & Modal Keymap
                  </span>
                  <span className="font-mono text-[11px] text-ink-muted">
                    README.md · DCC_SPEC.md
                  </span>
                </div>
                <div className="grid divide-y divide-line-subtle sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                  <div className="p-4">
                    <div className="font-mono text-[11px] text-ink-muted">
                      Modal Mesh & UV Operations
                    </div>
                    <dl className="mt-3 space-y-2 font-mono text-xs">
                      <div className="flex justify-between gap-2">
                        <dt className="text-accent">Tab / 1 2 3</dt>
                        <dd className="text-ink-secondary">Edit Mode · V / E / F</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-accent">G · R · S (+X/Y/Z)</dt>
                        <dd className="text-ink-secondary">Transform + axis lock</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-accent">E · I · Ctrl+B · Ctrl+R</dt>
                        <dd className="text-ink-secondary">Extrude, inset, bevel, cut</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-accent">M · Shift+N · U</dt>
                        <dd className="text-ink-secondary">Merge, normals, UV unwrap</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt className="text-accent">[ ] · Ctrl · Shift</dt>
                        <dd className="text-ink-secondary">Sculpt size, invert, smooth</dd>
                      </div>
                    </dl>
                  </div>
                  <div className="p-4">
                    <div className="font-mono text-[11px] text-ink-muted">
                      Data Flow Inside aether_dcc
                    </div>
                    <ol className="mt-3 space-y-2.5 text-xs text-ink-secondary">
                      <li className="rounded border border-line-subtle bg-canvas p-2.5">
                        <span className="font-mono text-ink">1. SlotMap Arena</span>{" "}
                        — Atomic Euler ops + topology validation.
                      </li>
                      <li className="rounded border border-line-subtle bg-canvas p-2.5">
                        <span className="font-mono text-ink">2. Dirty Tessellator</span>{" "}
                        — Fan (convex) & ear-clipping (concave) n-gons.
                      </li>
                      <li className="rounded border border-line-subtle bg-canvas p-2.5">
                        <span className="font-mono text-ink">3. PBR DAG -&gt; WGSL</span>{" "}
                        — Cycle-checked topological shader hot-reload.
                      </li>
                    </ol>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Split B: Tiered GPU-Driven Renderer */}
          <div className="grid gap-10 border-t border-line-subtle pt-16 lg:grid-cols-12 lg:items-start">
            <div className="order-2 lg:order-1 lg:col-span-7">
              <RendererTierTabs />
            </div>

            <div className="order-1 lg:order-2 lg:col-span-5">
              <p className="font-mono text-xs text-accent">
                crates/aether_render · Zero-Alloc Frame Loop
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
                Tiered GPU-driven rendering from browser WebGPU to ReSTIR GI.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                Aether inspects the active <code className="font-mono text-ink">wgpu</code>{" "}
                adapter on startup and selects Tier 0, Tier 1, or Tier 2—scaling
                from Forward+ clustered PBR in browsers up to 64-vertex /
                124-triangle GPU-culled meshlets,{" "}
                <code className="font-mono text-ink">Rg32Uint</code> visibility
                buffers, ReSTIR global illumination, and froxel volumetric fog.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                Every WGSL shader in <code className="font-mono text-ink">shaders/</code>{" "}
                is validated at test time via <code className="font-mono text-ink">naga</code>,
                and <code className="font-mono text-ink">render_frame()</code>{" "}
                performs zero <code className="font-mono text-ink">Vec</code>{" "}
                heap allocations. You can also import{" "}
                <code className="font-mono text-ink">.ply</code> and{" "}
                <code className="font-mono text-ink">.splat</code> 3D Gaussian
                Splatting captures alongside mesh scenes.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/features/gpu-renderer"
                  className="rounded border border-line-strong bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:bg-raised"
                >
                  Renderer Architecture
                </Link>
                <SourceBadgeLink label="RENDER_SPEC.md" path="RENDER_SPEC.md" />
              </div>
            </div>
          </div>

          {/* Split C: Gameplay Simulation & Live Rhai Hot Reload */}
          <div className="grid gap-10 border-t border-line-subtle pt-16 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="font-mono text-xs text-accent">
                aether_physics · aether_audio · aether_script
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
                Deterministic 60 Hz simulation and live-reloading Rhai scripts.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                Run, pause, single-step (1/60 s), and stop scenes directly in
                the editor. Stopping Play-in-Editor restores entity poses while
                keeping any Rhai or visual node script edits you saved mid-session.
              </p>
              <dl className="mt-5 space-y-3 border-t border-line-subtle pt-4 text-xs">
                <div>
                  <dt className="font-mono font-medium text-ink">
                    Unified XPBD Solver + Convex Decomposition
                  </dt>
                  <dd className="mt-0.5 text-ink-secondary">
                    Rigid bodies, cloth/jelly soft bodies, character controllers,
                    5 joint types, and cached convex hull splitting for moving
                    concave meshes.
                  </dd>
                </div>
                <div>
                  <dt className="font-mono font-medium text-ink">
                    Lock-Free Spatial Audio & Procedural Synth
                  </dt>
                  <dd className="mt-0.5 text-ink-secondary">
                    SPSC ring buffer (<code className="font-mono text-ink">rtrb</code>)
                    feeding <code className="font-mono text-ink">cpal</code> or Web
                    Audio with <code className="font-mono text-ink">.wav</code>/
                    <code className="font-mono text-ink">.ogg</code> files, synthesized
                    foley presets, Doppler shift, and reverb.
                  </dd>
                </div>
              </dl>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/features/physics-audio-scripting"
                  className="rounded border border-line-strong bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:bg-raised"
                >
                  Simulation & Scripting Details
                </Link>
                <Link
                  href="/docs/getting-started/first-scene"
                  className="font-mono text-xs text-accent underline-offset-4 hover:underline"
                >
                  Walk through Coin Hunt
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <CodeBlock
                title="examples/scripts/Player.rhai"
                language="rust"
                code={PLAYER_RHAI_PREVIEW}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. Workflow Pipeline: From .aether Scene to Verified Multi-Platform Build */}
      <section className="border-b border-line-subtle bg-surface">
        <div className="mx-auto max-w-[1240px] px-4 py-16 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="font-mono text-xs text-accent">
                Scene -&gt; Cook -&gt; Virtual Device Soak -&gt; Standalone Runtime
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
                From open scene to regression-checked standalone game.
              </h2>
            </div>
            <Link
              href="/docs/build/exporting-games"
              className="font-mono text-xs font-medium text-accent underline-offset-4 hover:underline"
            >
              Export & VM testing documentation
            </Link>
          </div>

          {/* 4-Step Sequential Pipeline (Genuine Sequence -> Numbered 01..04) */}
          <ol className="mt-8 grid gap-4 md:grid-cols-4">
            <li className="rounded-md border border-line bg-canvas p-4">
              <div className="font-mono text-xs text-accent">Step 1 · Author</div>
              <h3 className="mt-1.5 text-sm font-semibold text-ink">
                Assemble .aether Scene
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                Compose entities, BMesh models, WGSL materials, and Rhai scripts
                manually or with the 17 local MCP tools.
              </p>
            </li>
            <li className="rounded-md border border-line bg-canvas p-4">
              <div className="font-mono text-xs text-accent">Step 2 · Cook</div>
              <h3 className="mt-1.5 text-sm font-semibold text-ink">
                Pack SHA-256 .aetherpak
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                <code className="font-mono text-ink">aether_build::cook</code>{" "}
                bakes meshlets, convex hull caches, GPU textures, and Naga-checked
                shaders incrementally.
              </p>
            </li>
            <li className="rounded-md border border-line bg-canvas p-4">
              <div className="font-mono text-xs text-accent">Step 3 · Soak Test</div>
              <h3 className="mt-1.5 text-sm font-semibold text-ink">
                Run 5 Device & VM Profiles
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                <code className="font-mono text-ink">aether test</code> boots QEMU,
                Android AVD, and Playwright WebGPU profiles, flagging &gt;10%
                frame-time regressions.
              </p>
            </li>
            <li className="rounded-md border border-line bg-canvas p-4">
              <div className="font-mono text-xs text-accent">Step 4 · Ship</div>
              <h3 className="mt-1.5 text-sm font-semibold text-ink">
                Link Thin aether_runtime
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                <code className="font-mono text-ink">aether build</code> compiles a
                standalone player binary with editor, DCC, and MCP crates
                completely stripped.
              </p>
            </li>
          </ol>

          {/* Platform Export Matrix + Local MCP / VM Summary */}
          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-md border border-line bg-canvas">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
                  <div>
                    <h3 className="text-sm font-semibold text-ink">
                      Game Export Targets (aether build --target)
                    </h3>
                    <p className="text-xs text-ink-muted">
                      Target formats for exported games—distinct from Aether
                      Editor downloads.
                    </p>
                  </div>
                  <Link
                    href="/docs/troubleshooting/known-limitations"
                    className="inline-flex items-center gap-1 font-mono text-xs text-amber underline-offset-4 hover:underline"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Platform caveats</span>
                  </Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-line bg-surface font-mono text-[11px] text-ink-muted">
                      <tr>
                        <th className="px-4 py-2.5">Target ID</th>
                        <th className="px-4 py-2.5">Output</th>
                        <th className="px-4 py-2.5">Status & Qualification</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line-subtle">
                      {GAME_EXPORT_TARGETS.map((t) => (
                        <tr key={t.id}>
                          <td className="whitespace-nowrap px-4 py-2.5 font-mono text-ink">
                            {t.id}
                          </td>
                          <td className="whitespace-nowrap px-4 py-2.5 text-ink-secondary">
                            {t.outputFormat}
                          </td>
                          <td className="px-4 py-2.5 text-ink-secondary">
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
            </div>

            <div className="flex flex-col justify-between gap-4 lg:col-span-5">
              <div className="rounded-md border border-line bg-canvas p-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-accent">
                    crates/aether_agent
                  </span>
                  <span className="rounded border border-line bg-surface px-2 py-0.5 font-mono text-[10px] text-ink-muted">
                    Opt-in local server
                  </span>
                </div>
                <h3 className="mt-2 text-base font-semibold text-ink">
                  Native MCP Server ({MCP_TOOL_FAMILIES.reduce((acc, f) => acc + f.tools.length, 0)}{" "}
                  Typed Tools)
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                  Launch <code className="font-mono text-ink">aether_editor --mcp-stdio</code>{" "}
                  or opt in to loopback HTTP (<code className="font-mono text-ink">127.0.0.1:7878/mcp</code>{" "}
                  with <code className="font-mono text-ink">Origin</code> header
                  rejection). No hosted AI service or game-runtime dependency is
                  bundled.
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-[11px] text-ink-secondary">
                  {MCP_TOOL_FAMILIES.map((f) => (
                    <span
                      key={f.family}
                      className="rounded border border-line-subtle bg-surface px-2 py-0.5"
                    >
                      {f.family} ({f.tools.length})
                    </span>
                  ))}
                </div>
                <div className="mt-4">
                  <Link
                    href="/features/agent-workflows"
                    className="font-mono text-xs text-accent underline-offset-4 hover:underline"
                  >
                    Explore local MCP workflows
                  </Link>
                </div>
              </div>

              <div className="rounded-md border border-line bg-canvas p-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-accent">
                    crates/aether_vm
                  </span>
                  <span className="font-mono text-[11px] text-ink-muted">
                    {VM_DEVICE_PROFILES.length} device profiles
                  </span>
                </div>
                <h3 className="mt-2 text-base font-semibold text-ink">
                  Integrated Device & VM Lab
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                  Automated soak runs across QEMU Linux (software & Venus Vulkan),
                  headless Android Emulator, and desktop/throttled Playwright
                  WebGPU browsers, logged to{" "}
                  <code className="font-mono text-ink">.aether/benchmarks.json</code>.
                </p>
                <div className="mt-4">
                  <Link
                    href="/features/device-vm-lab"
                    className="font-mono text-xs text-accent underline-offset-4 hover:underline"
                  >
                    Inspect VM profiles & thresholds
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Subsystem Directory & Live Release / Known Limitations Ledger */}
      <section className="mx-auto max-w-[1240px] px-4 py-16 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* All 7 Subsystems Compact Index */}
          <div className="lg:col-span-7">
            <div className="flex items-center gap-2 font-mono text-xs text-accent">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Engine Subsystems</span>
            </div>
            <h2 className="mt-2 text-xl font-semibold tracking-tight text-ink">
              Explore all seven verified engine pillars
            </h2>
            <div className="mt-5 divide-y divide-line border-y border-line">
              {FEATURE_GROUPS.map((group) => (
                <Link
                  key={group.slug}
                  href={`/features/${group.slug}`}
                  className="group flex flex-col justify-between gap-2 py-3.5 transition-colors hover:bg-surface/60 sm:flex-row sm:items-center sm:px-2"
                >
                  <div>
                    <div className="text-sm font-medium text-ink group-hover:text-accent">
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

          {/* Live Release Metadata & Known Limitations Disclosure */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-md border border-line-strong bg-surface p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-accent">
                  Latest GitHub Release
                </span>
                <span className="rounded border border-line bg-canvas px-2 py-0.5 font-mono text-[11px] text-ink-secondary">
                  {latestResult.status === "ok"
                    ? "Verified via GitHub API"
                    : latestResult.status === "stale_cache"
                    ? "Cached snapshot"
                    : "GitHub Releases"}
                </span>
              </div>

              <h3 className="mt-2 text-lg font-semibold text-ink">
                {release ? release.title : "Aether Engine v0.1.0"}
              </h3>
              <p className="mt-1 font-mono text-xs text-ink-muted">
                {release
                  ? `Tag ${release.tagName} · Published ${release.formattedDate} · ${binaryAssetCount} attached desktop binary ${
                      binaryAssetCount === 1 ? "package" : "packages"
                    }`
                  : "Live GitHub metadata temporarily unreachable — view releases on GitHub or build from source."}
              </p>

              <p className="mt-3 text-xs leading-relaxed text-ink-secondary">
                {binaryAssetCount > 0
                  ? "Prebuilt desktop editor packages are attached to this release. Select your OS on the Download page."
                  : "No prebuilt desktop binary archives are currently attached to this release tag on GitHub. Build the native or WebGPU editor directly from source with Rust 1.95+."}
              </p>

              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link
                  href="/download"
                  className="inline-flex items-center gap-1.5 rounded bg-accent px-3.5 py-2 text-xs font-semibold text-accent-ink hover:bg-accent-strong"
                >
                  <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {binaryAssetCount > 0
                      ? "Download Packages"
                      : "Download & Build Instructions"}
                  </span>
                </Link>
                <a
                  href={release?.htmlUrl ?? REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded border border-line bg-raised px-3 py-2 text-xs font-medium text-ink hover:border-line-strong"
                >
                  <span>GitHub Release</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="rounded-md border border-amber/35 bg-amber-dim p-5">
              <div className="flex items-center gap-2 font-mono text-xs font-medium text-amber">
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
                  Read full compatibility & troubleshooting notes
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
