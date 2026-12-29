"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { CodeBlock } from "./CodeBlock";
import { MCP_TOOL_FAMILIES } from "@/data/engine-facts";

interface ToolDetail {
  name: string;
  family: string;
  summary: string;
  mutatesCommandBus: boolean;
  sampleRequest: string;
}

const SAMPLE_PAYLOADS: Record<
  string,
  { mutates: boolean; params: Record<string, unknown> }
> = {
  scene_inspect: { mutates: false, params: {} },
  scene_mutate: {
    mutates: true,
    params: {
      label: "Spawn key light and crate",
      commands: [
        { Spawn: { name: "Crate", mesh: "cube", position: [0.0, 1.5, 0.0] } },
      ],
    },
  },
  viewport_capture: {
    mutates: false,
    params: {
      width: 1280,
      height: 720,
      camera: {
        position: [6.0, 4.0, 8.0],
        target: [0.0, 1.0, 0.0],
        fov_y_degrees: 50,
      },
      show_grid: false,
    },
  },
  dcc_create_primitive: {
    mutates: true,
    params: { shape: "cube", name: "PillarBase", size: 2.0 },
  },
  dcc_edit_mesh: {
    mutates: true,
    params: {
      entity: 1,
      operations: [
        { select_face_normal: [0.0, 1.0, 0.0] },
        { extrude: 1.75 },
        { bevel: { width: 0.12, segments: 2 } },
        { unwrap_uv: true },
      ],
    },
  },
  dcc_sculpt_stroke: {
    mutates: true,
    params: {
      entity: 1,
      brush: "clay",
      radius: 0.45,
      points: [
        [0.0, 1.2, 0.5],
        [0.3, 1.4, 0.5],
      ],
    },
  },
  dcc_material_graph: {
    mutates: true,
    params: {
      name: "BrushedSteel",
      assign_to: [1],
      metallic: 0.9,
      roughness: 0.28,
    },
  },
  dcc_export_glb: {
    mutates: false,
    params: { file_stem: "pillar_asset" },
  },
  render_set_config: {
    mutates: false,
    params: {
      tier: 2,
      global_illumination: true,
      fog_density: 0.015,
      taa: true,
    },
  },
  render_get_stats: { mutates: false, params: {} },
  render_import_3dgs: {
    mutates: true,
    params: { path: "./captures/courtyard.splat", name: "CourtyardScan" },
  },
  physics_add_body: {
    mutates: true,
    params: {
      entity: 1,
      kind: "rigid",
      mass: 4.0,
      friction: 0.6,
    },
  },
  audio_attach_source: {
    mutates: true,
    params: { entity: 1, preset: "pickup", spatial: true },
  },
  script_attach: {
    mutates: true,
    params: {
      entity: 1,
      source:
        "let spin = 90.0;\nfn on_fixed_update(dt) { entity.set_rotation(vec3(0, time * this.spin, 0)); }",
    },
  },
  pie_control: {
    mutates: false,
    params: { action: "step", step_frames: 60 },
  },
  build_export: {
    mutates: false,
    params: { target: "windows-x64", release: true, wait_seconds: 25 },
  },
  vm_list_profiles: { mutates: false, params: {} },
  vm_test_run: {
    mutates: false,
    params: {
      profiles: ["web-desktop-webgpu"],
      seconds: 15,
      wait_seconds: 30,
    },
  },
};

const ALL_TOOLS: ToolDetail[] = MCP_TOOL_FAMILIES.flatMap((fam) =>
  fam.tools.map((t) => {
    const sample = SAMPLE_PAYLOADS[t.name] ?? { mutates: false, params: {} };
    return {
      name: t.name,
      family: fam.family,
      summary: t.summary,
      mutatesCommandBus: sample.mutates,
      sampleRequest: JSON.stringify(
        {
          jsonrpc: "2.0",
          id: 1,
          method: "tools/call",
          params: {
            name: t.name,
            arguments: sample.params,
          },
        },
        null,
        2
      ),
    };
  })
);

export function McpToolExplorer() {
  const [familyFilter, setFamilyFilter] = useState<string>("All");
  const [search, setSearch] = useState<string>("");
  const [selectedName, setSelectedName] = useState<string>("scene_inspect");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_TOOLS.filter((tool) => {
      if (familyFilter !== "All" && tool.family !== familyFilter) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.summary.toLowerCase().includes(q)
      );
    });
  }, [familyFilter, search]);

  const activeTool =
    filtered.find((t) => t.name === selectedName) ??
    filtered[0] ??
    ALL_TOOLS[0];

  return (
    <div className="overflow-hidden rounded-lg border border-line-strong bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-canvas px-4 py-3">
        <div className="font-display text-sm font-semibold text-ink">
          Interactive MCP Tool Inspector (17 Verified Tools)
        </div>
        <div className="flex items-center gap-2 rounded border border-line bg-surface px-2.5 py-1">
          <Search className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          <input
            type="search"
            name="mcpToolFilter"
            autoComplete="off"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter tools…"
            aria-label="Filter 17 MCP tools"
            className="w-40 bg-transparent font-mono text-xs text-ink placeholder:text-ink-muted focus:outline-none"
          />
        </div>
      </div>

      {/* Subsystem Filter Pills */}
      <div className="flex flex-wrap gap-1.5 border-b border-line-subtle bg-surface px-4 py-2.5">
        {["All", ...MCP_TOOL_FAMILIES.map((f) => f.family)].map((fam) => {
          const active = familyFilter === fam;
          return (
            <button
              key={fam}
              type="button"
              onClick={() => setFamilyFilter(fam)}
              aria-pressed={active}
              className={`rounded px-2.5 py-1 font-mono text-[11px] transition-colors ${
                active
                  ? "bg-accent font-semibold text-accent-ink"
                  : "border border-line bg-canvas text-ink-secondary hover:text-ink"
              }`}
            >
              {fam}
            </button>
          );
        })}
      </div>

      <div className="grid divide-y divide-line lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Tool Selector List */}
        <div className="max-h-[380px] overflow-y-auto p-2 lg:col-span-5">
          {filtered.length === 0 ? (
            <p className="p-4 text-xs text-ink-muted">
              No MCP tools matched &ldquo;{search}&rdquo;.
            </p>
          ) : (
            <ul className="space-y-1">
              {filtered.map((tool) => {
                const isSel = tool.name === activeTool.name;
                return (
                  <li key={tool.name}>
                    <button
                      type="button"
                      onClick={() => setSelectedName(tool.name)}
                      aria-pressed={isSel}
                      className={`flex w-full items-center justify-between gap-2 rounded px-3 py-2 text-left transition-colors ${
                        isSel
                          ? "border border-accent/50 bg-raised text-ink"
                          : "border border-transparent text-ink-secondary hover:bg-raised/60 hover:text-ink"
                      }`}
                    >
                      <span className="font-mono text-xs font-medium">
                        {tool.name}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                          tool.mutatesCommandBus
                            ? "bg-amber-dim text-amber"
                            : "bg-canvas text-ink-muted"
                        }`}
                      >
                        {tool.mutatesCommandBus ? "Undo step" : "Read / Job"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Selected Tool Contract & JSON-RPC Payload */}
        <div className="space-y-4 p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono text-base font-semibold text-accent">
                {activeTool.name}
              </span>
              <span className="ml-2 font-mono text-xs text-ink-muted">
                ({activeTool.family})
              </span>
            </div>
            <span className="rounded border border-line bg-canvas px-2 py-0.5 font-mono text-[11px] text-ink-secondary">
              {activeTool.mutatesCommandBus
                ? "Atomic CommandBus undo transaction"
                : "Non-destructive query / runner"}
            </span>
          </div>

          <p className="text-xs leading-relaxed text-ink-secondary">
            {activeTool.summary}
          </p>

          <CodeBlock
            title={`JSON-RPC 2.0 request — ${activeTool.name}`}
            language="json"
            code={activeTool.sampleRequest}
          />
        </div>
      </div>
    </div>
  );
}
