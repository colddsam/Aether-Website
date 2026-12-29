"use client";

import { useState } from "react";

type ModeId = "manual" | "studio" | "agent";

interface PanelMeta {
  id: string;
  title: string;
  modulePath: string;
  summary: string;
  commandFlow: string;
}

const PANELS: Record<string, PanelMeta> = {
  viewport: {
    id: "viewport",
    title: "Viewport",
    modulePath: "crates/aether_ui/src/viewport.rs",
    summary:
      "Renders the wgpu 30 scene (Tier 0/1/2), transform gizmos, modal BMesh handles, and collider/raycast/audio debug overlays.",
    commandFlow: "Gizmo drag -> UiAction -> EngineCommand -> CommandBus",
  },
  outliner: {
    id: "outliner",
    title: "Outliner",
    modulePath: "crates/aether_ui/src/outliner.rs",
    summary:
      "Displays the archetype ECS entity tree, cameras, lights, meshes, and Gaussian splat nodes with hierarchy selection.",
    commandFlow: "Spawn / reparent -> EngineCommand::Spawn / Hierarchy",
  },
  inspector: {
    id: "inspector",
    title: "Inspector",
    modulePath: "crates/aether_ui/src/inspector.rs",
    summary:
      "Edits metric transforms, PBR materials, XPBD physics bodies/joints, spatial audio sources, and attached scripts.",
    commandFlow: "Field commit -> serializable EngineCommand undo step",
  },
  renderer: {
    id: "renderer",
    title: "Renderer",
    modulePath: "crates/aether_ui/src/profiler.rs",
    summary:
      "Switches RenderTier (0 / 1 / 2), volumetric fog, GI, and TAA while plotting frame timings, culled meshlets, and VRAM.",
    commandFlow: "Tier toggle -> RenderConfig update + live pass stats",
  },
  assets: {
    id: "assets",
    title: "Assets",
    modulePath: "crates/aether_ui/src/assets.rs",
    summary:
      "Browses project meshes, textures, material graphs, .ply/.splat captures, and sibling scripts/ files.",
    commandFlow: "Asset assign -> EngineCommand on active entity",
  },
  console: {
    id: "console",
    title: "Console",
    modulePath: "crates/aether_ui/src/console.rs",
    summary:
      "Streams engine diagnostics, Rhai `log.info(...)` gameplay output, and Naga WGSL shader compile errors.",
    commandFlow: "Read-only diagnostic sink across PIE and MCP step_frames",
  },
  script: {
    id: "script",
    title: "Script",
    modulePath: "crates/aether_ui/src/script_editor.rs, logic_nodes.rs",
    summary:
      "Authors hot-reloadable Rhai scripts or Blueprint-style visual logic DAGs that compile directly to Rhai ASTs.",
    commandFlow: "Save -> <5 ms live hot-reload preserving entity state",
  },
  agent_activity: {
    id: "agent_activity",
    title: "Agent activity",
    modulePath: "crates/aether_ui/src/console.rs",
    summary:
      "Audits every incoming MCP request (`scene_inspect`, `scene_mutate`, `dcc_edit_mesh`, `vm_test_run`) tagged `CommandSource::Agent`.",
    commandFlow: "MCP JSON-RPC -> AgentQueue -> atomic CommandBus batch",
  },
  lab: {
    id: "lab",
    title: "Device & VM Lab",
    modulePath: "crates/aether_ui/src/lab_panel.rs",
    summary:
      "Runs unattended playtests on QEMU Linux, headless Android AVD, and Playwright WebGPU profiles with >10% regression checks.",
    commandFlow: "Job::new(Kind::Test) -> .aether/benchmarks.json",
  },
  shelf: {
    id: "shelf",
    title: "Tool shelf (212 px)",
    modulePath: "crates/aether_ui/src/studio/shelf.rs",
    summary:
      "Dedicated left panel active in Studio mode providing buttons for every modal BMesh, Sculpt, and UV shortcut.",
    commandFlow: "Extrude / Bevel / Sculpt -> EngineCommand::Dcc(...)",
  },
  shader_nodes: {
    id: "shader_nodes",
    title: "Shader nodes",
    modulePath: "crates/aether_ui/src/studio/nodes.rs",
    summary:
      "Cycle-checked PBR material DAG (`Float`, `Vec2`, `Vec3`, `Vec4`) compiled topologically to hot-reloaded WGSL.",
    commandFlow: "Graph edit -> topological WGSL compile (magenta fallback)",
  },
  uv_editor: {
    id: "uv_editor",
    title: "UV editor",
    modulePath: "crates/aether_ui/src/studio/uv_editor.rs",
    summary:
      "Auto-focused when entering Studio UV mode; inspects seam unwraps (`U`) and LSCM/ABF++ UV islands.",
    commandFlow: "Unwrap / seam -> EngineCommand::Dcc on SlotMap BMesh",
  },
};

const MODES: { id: ModeId; label: string; fnName: string; note: string }[] = [
  {
    id: "manual",
    label: "Manual Mode",
    fnName: "manual_layout()",
    note: "Scene assembly, Play-in-Editor, and live Rhai iteration",
  },
  {
    id: "studio",
    label: "3D Studio Mode",
    fnName: "studio_layout()",
    note: "Adds fixed 212 px Tool Shelf, Shader nodes, and UV editor",
  },
  {
    id: "agent",
    label: "Agent-First (MCP)",
    fnName: "agent_layout()",
    note: "Promotes Agent activity beside the viewport for live MCP auditing",
  },
];

interface DockPanelCardProps {
  id: string;
  selectedPanelId: string;
  onSelect: (id: string) => void;
  badge?: string;
  className?: string;
}

function DockPanelCard({
  id,
  selectedPanelId,
  onSelect,
  badge,
  className = "",
}: DockPanelCardProps) {
  const meta = PANELS[id];
  const isSelected = selectedPanelId === id;
  return (
    <button
      type="button"
      onClick={() => onSelect(id)}
      aria-pressed={isSelected}
      className={`group flex flex-col justify-between rounded border p-2.5 text-left transition-colors ${
        isSelected
          ? "border-accent bg-raised/95 text-ink"
          : "border-line bg-surface/90 text-ink-secondary hover:border-line-strong hover:bg-raised/60 hover:text-ink"
      } ${className}`}
    >
      <div className="flex w-full items-center justify-between gap-1.5">
        <span className="font-mono text-xs font-medium text-ink">
          {meta.title}
        </span>
        {badge ? (
          <span className="rounded bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-ink-muted">
            {badge}
          </span>
        ) : null}
      </div>
      <span className="mt-2 truncate font-mono text-[10px] text-ink-muted group-hover:text-ink-secondary">
        {meta.modulePath.replace("crates/aether_ui/src/", "")}
      </span>
    </button>
  );
}

export function InteractiveEditorSchematic() {
  const [mode, setMode] = useState<ModeId>("manual");
  const [selectedPanelId, setSelectedPanelId] = useState<string>("viewport");

  const activePanel = PANELS[selectedPanelId] ?? PANELS.viewport;

  function selectMode(nextMode: ModeId) {
    setMode(nextMode);
    if (nextMode === "studio") {
      setSelectedPanelId("shader_nodes");
    } else if (nextMode === "agent") {
      setSelectedPanelId("agent_activity");
    } else {
      setSelectedPanelId("viewport");
    }
  }

  function handleTabKeyDown(e: React.KeyboardEvent, idx: number) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = MODES[(idx + 1) % MODES.length];
      selectMode(next.id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = MODES[(idx - 1 + MODES.length) % MODES.length];
      selectMode(prev.id);
    }
  }

  return (
    <figure
      aria-label="Interactive architectural schematic of Aether Editor egui_dock layouts"
      className="overflow-hidden rounded-md border border-line-strong bg-surface"
    >
      {/* Schematic Chrome Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-canvas px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-accent" />
          <span className="font-mono text-[11px] font-medium text-ink">
            aether_ui::EditorUi
          </span>
          <span className="font-mono text-[11px] text-ink-muted">
            · illustrative dock schematic
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Editor workspace layout modes"
          className="flex flex-wrap gap-1"
        >
          {MODES.map((m, idx) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                id={`schematic-tab-${m.id}`}
                aria-selected={active}
                aria-controls={`schematic-panel-${m.id}`}
                tabIndex={active ? 0 : -1}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                onClick={() => selectMode(m.id)}
                className={`rounded px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  active
                    ? "bg-accent font-semibold text-accent-ink"
                    : "border border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Top Bar Simulation (PIE + Scene + MCP Status) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-subtle bg-surface px-3.5 py-2 font-mono text-[11px]">
        <div className="flex items-center gap-3 text-ink-secondary">
          <span className="text-ink">examples/coin_hunt.aether</span>
          <span className="text-ink-muted">|</span>
          <span className="text-ink-muted">PIE: Play · Pause · Step · Stop</span>
        </div>
        <div className="flex items-center gap-2 text-ink-muted">
          <span>{MODES.find((m) => m.id === mode)?.fnName}</span>
          <span className="rounded border border-line bg-canvas px-1.5 py-0.5 text-[10px] text-accent">
            wgpu 30
          </span>
        </div>
      </div>

      {/* Dock Topology Grid */}
      <div
        role="tabpanel"
        id={`schematic-panel-${mode}`}
        aria-labelledby={`schematic-tab-${mode}`}
        className="bg-workstation-subgrid p-3"
      >
        {mode === "manual" ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
            <div className="grid gap-2 sm:col-span-9">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-9">
                <DockPanelCard
                  id="outliner"
                  selectedPanelId={selectedPanelId}
                  onSelect={setSelectedPanelId}
                  badge="ECS"
                  className="min-h-[152px] sm:col-span-2"
                />
                <div
                  onClick={() => setSelectedPanelId("viewport")}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedPanelId("viewport");
                    }
                  }}
                  aria-pressed={selectedPanelId === "viewport"}
                  className={`relative flex min-h-[176px] cursor-pointer flex-col justify-between rounded border p-3 transition-colors sm:col-span-7 ${
                    selectedPanelId === "viewport"
                      ? "border-accent bg-canvas/95"
                      : "border-line bg-canvas/85 hover:border-line-strong"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-medium text-ink">
                      Viewport (3D Scene)
                    </span>
                    <span className="font-mono text-[10px] text-accent">
                      RenderTier 2 · ReSTIR GI
                    </span>
                  </div>

                  {/* Clean Vector Coordinate & Meshlet Schematic */}
                  <svg
                    viewBox="0 0 360 110"
                    className="my-2 h-24 w-full"
                    aria-hidden="true"
                  >
                    <line
                      x1="20"
                      y1="88"
                      x2="340"
                      y2="88"
                      stroke="#1F2933"
                      strokeWidth="1"
                    />
                    <line
                      x1="65"
                      y1="100"
                      x2="145"
                      y2="50"
                      stroke="#1F2933"
                      strokeWidth="1"
                    />
                    <line
                      x1="295"
                      y1="100"
                      x2="215"
                      y2="50"
                      stroke="#1F2933"
                      strokeWidth="1"
                    />
                    <polygon
                      points="180,18 232,42 232,82 180,98 128,82 128,42"
                      fill="rgba(121, 217, 232, 0.07)"
                      stroke="#79D9E8"
                      strokeWidth="1.25"
                    />
                    <line
                      x1="180"
                      y1="18"
                      x2="180"
                      y2="98"
                      stroke="#79D9E8"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                    <line
                      x1="128"
                      y1="42"
                      x2="232"
                      y2="42"
                      stroke="#364554"
                      strokeWidth="1"
                    />
                    <line
                      x1="42"
                      y1="82"
                      x2="68"
                      y2="82"
                      stroke="#EB5260"
                      strokeWidth="2"
                    />
                    <line
                      x1="42"
                      y1="82"
                      x2="42"
                      y2="56"
                      stroke="#82C83C"
                      strokeWidth="2"
                    />
                    <line
                      x1="42"
                      y1="82"
                      x2="28"
                      y2="94"
                      stroke="#4A8EF5"
                      strokeWidth="2"
                    />
                    <text
                      x="72"
                      y="85"
                      fill="#EB5260"
                      fontSize="9"
                      fontFamily="monospace"
                    >
                      X
                    </text>
                    <text
                      x="39"
                      y="51"
                      fill="#82C83C"
                      fontSize="9"
                      fontFamily="monospace"
                    >
                      Y
                    </text>
                    <text
                      x="19"
                      y="99"
                      fill="#4A8EF5"
                      fontSize="9"
                      fontFamily="monospace"
                    >
                      -Z
                    </text>
                  </svg>

                  <div className="flex items-center justify-between font-mono text-[10px] text-ink-muted">
                    <span>Meters · Y-up · Linear RGB</span>
                    <span>Click any panel to inspect source</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                <DockPanelCard
                  id="assets"
                  selectedPanelId={selectedPanelId}
                  onSelect={setSelectedPanelId}
                />
                <DockPanelCard
                  id="console"
                  selectedPanelId={selectedPanelId}
                  onSelect={setSelectedPanelId}
                />
                <DockPanelCard
                  id="script"
                  selectedPanelId={selectedPanelId}
                  onSelect={setSelectedPanelId}
                  badge="Rhai"
                />
                <DockPanelCard
                  id="agent_activity"
                  selectedPanelId={selectedPanelId}
                  onSelect={setSelectedPanelId}
                  badge="MCP"
                />
                <DockPanelCard
                  id="lab"
                  selectedPanelId={selectedPanelId}
                  onSelect={setSelectedPanelId}
                  badge="VM"
                  className="col-span-2 sm:col-span-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:col-span-3 sm:grid-cols-1">
              <DockPanelCard
                id="inspector"
                selectedPanelId={selectedPanelId}
                onSelect={setSelectedPanelId}
                badge="Props"
                className="min-h-[120px]"
              />
              <DockPanelCard
                id="renderer"
                selectedPanelId={selectedPanelId}
                onSelect={setSelectedPanelId}
                badge="Tiers"
                className="min-h-[112px]"
              />
            </div>
          </div>
        ) : null}

        {mode === "studio" ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
            <DockPanelCard
              id="shelf"
              selectedPanelId={selectedPanelId}
              onSelect={setSelectedPanelId}
              badge="BMesh"
              className="min-h-[220px] sm:col-span-3"
            />
            <div className="grid gap-2 sm:col-span-6">
              <DockPanelCard
                id="viewport"
                selectedPanelId={selectedPanelId}
                onSelect={setSelectedPanelId}
                badge="Edit / Sculpt"
                className="min-h-[136px]"
              />
              <div className="grid grid-cols-2 gap-2">
                <DockPanelCard
                  id="shader_nodes"
                  selectedPanelId={selectedPanelId}
                  onSelect={setSelectedPanelId}
                  badge="WGSL"
                />
                <DockPanelCard
                  id="uv_editor"
                  selectedPanelId={selectedPanelId}
                  onSelect={setSelectedPanelId}
                  badge="LSCM"
                />
                <DockPanelCard
                  id="script"
                  selectedPanelId={selectedPanelId}
                  onSelect={setSelectedPanelId}
                />
                <DockPanelCard
                  id="console"
                  selectedPanelId={selectedPanelId}
                  onSelect={setSelectedPanelId}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:col-span-3 sm:grid-cols-1">
              <DockPanelCard
                id="inspector"
                selectedPanelId={selectedPanelId}
                onSelect={setSelectedPanelId}
              />
              <DockPanelCard
                id="renderer"
                selectedPanelId={selectedPanelId}
                onSelect={setSelectedPanelId}
              />
              <DockPanelCard
                id="outliner"
                selectedPanelId={selectedPanelId}
                onSelect={setSelectedPanelId}
                className="col-span-2 sm:col-span-1"
              />
            </div>
          </div>
        ) : null}

        {mode === "agent" ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
            <div className="grid gap-2 sm:col-span-8">
              <DockPanelCard
                id="viewport"
                selectedPanelId={selectedPanelId}
                onSelect={setSelectedPanelId}
                badge="viewport_capture"
                className="min-h-[154px]"
              />
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <DockPanelCard
                  id="console"
                  selectedPanelId={selectedPanelId}
                  onSelect={setSelectedPanelId}
                />
                <DockPanelCard
                  id="assets"
                  selectedPanelId={selectedPanelId}
                  onSelect={setSelectedPanelId}
                />
                <DockPanelCard
                  id="script"
                  selectedPanelId={selectedPanelId}
                  onSelect={setSelectedPanelId}
                  badge="script_attach"
                />
                <DockPanelCard
                  id="lab"
                  selectedPanelId={selectedPanelId}
                  onSelect={setSelectedPanelId}
                  badge="vm_test_run"
                />
              </div>
            </div>
            <div className="grid gap-2 sm:col-span-4">
              <DockPanelCard
                id="agent_activity"
                selectedPanelId={selectedPanelId}
                onSelect={setSelectedPanelId}
                badge="17 MCP tools"
                className="min-h-[118px]"
              />
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-1">
                <DockPanelCard
                  id="outliner"
                  selectedPanelId={selectedPanelId}
                  onSelect={setSelectedPanelId}
                />
                <DockPanelCard
                  id="inspector"
                  selectedPanelId={selectedPanelId}
                  onSelect={setSelectedPanelId}
                />
                <DockPanelCard
                  id="renderer"
                  selectedPanelId={selectedPanelId}
                  onSelect={setSelectedPanelId}
                />
              </div>
            </div>
          </div>
        ) : null}
      </div>

      {/* Selected Panel Telemetry Drawer */}
      <figcaption className="border-t border-line bg-canvas px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded bg-accent-dim px-2 py-0.5 font-mono text-xs font-medium text-accent">
              {activePanel.title}
            </span>
            <span className="font-mono text-xs text-ink-muted">
              {activePanel.modulePath}
            </span>
          </div>
          <span className="font-mono text-[11px] text-amber">
            {activePanel.commandFlow}
          </span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
          {activePanel.summary}
        </p>
      </figcaption>
    </figure>
  );
}
