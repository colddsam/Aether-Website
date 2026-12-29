"use client";

import { useState } from "react";

interface StudioShortcut {
  keys: string;
  action: string;
  category: "Mode & Select" | "Transform" | "Topology" | "Sculpt & Shaders";
  modalModifiers: string;
  engineBehavior: string;
  mcpEquivalent: string;
}

const SHORTCUTS: StudioShortcut[] = [
  {
    keys: "Tab",
    action: "Toggle Object Mode / Edit Mode",
    category: "Mode & Select",
    modalModifiers: "Applies to active selected BMesh entity",
    engineBehavior:
      "Switches viewport handles between entity transform gizmos and SlotMap BMesh element picking.",
    mcpEquivalent: "dcc_create_primitive / dcc_edit_mesh",
  },
  {
    keys: "1 / 2 / 3",
    action: "Vertex, Edge, or Face Selection",
    category: "Mode & Select",
    modalModifiers: "Drag: Box select · Shift: Add · Ctrl: Remove · Alt+Click: Edge loop",
    engineBehavior:
      "Indexes generational VertId, EdgeId, or FaceId keys inside slotmap::SlotMap.",
    mcpEquivalent: "dcc_edit_mesh (select by index, bounds, normal, loop, ring)",
  },
  {
    keys: "A / Alt+A / Ctrl+I / Ctrl +/-",
    action: "Select All, None, Invert, Grow, Shrink",
    category: "Mode & Select",
    modalModifiers: "Alt+Z toggles X-ray viewport selection",
    engineBehavior:
      "Traverses radial/half-edge LoopId adjacency without raw pointers.",
    mcpEquivalent: "dcc_edit_mesh selection filters",
  },
  {
    keys: "G / R / S",
    action: "Grab (Move), Rotate, Scale",
    category: "Transform",
    modalModifiers:
      "X / Y / Z: Lock axis · Type digits: Exact metric value · Left-click: Confirm · Esc / Right-click: Cancel",
    engineBehavior:
      "Dispatches EngineCommand::Dcc(TransformSelection) and flags n-gon tessellator dirty.",
    mcpEquivalent: "dcc_edit_mesh (transform)",
  },
  {
    keys: "E / I",
    action: "Extrude or Inset Faces",
    category: "Topology",
    modalModifiers:
      "Type exact metric offset or move pointer; leaves newly created faces selected",
    engineBehavior:
      "Executes atomic Euler operators (make_vert, make_edge, make_face) validated by validate_topology().",
    mcpEquivalent: "dcc_edit_mesh (extrude, inset)",
  },
  {
    keys: "Ctrl+B / Ctrl+R",
    action: "Bevel Edges or Loop Cut",
    category: "Topology",
    modalModifiers:
      "Mouse scroll wheel adjusts bevel segments or loop cut count live before confirm",
    engineBehavior:
      "Splits half-edge loops atomically and triangulates convex fans / concave ear-clips.",
    mcpEquivalent: "dcc_edit_mesh (bevel, loop_cut)",
  },
  {
    keys: "X / M / Shift+N / U",
    action: "Delete, Merge by Distance, Recalc Normals, UV Unwrap",
    category: "Topology",
    modalModifiers: "Entering UV mode auto-focuses the UV editor dock tab",
    engineBehavior:
      "Runs LSCM / ABF++ unwrap on marked seams and updates GPU UV buffers.",
    mcpEquivalent: "dcc_edit_mesh (delete, set_seam, unwrap_uv)",
  },
  {
    keys: "[ / ] · Ctrl · Shift",
    action: "Sculpt Brush Radius, Invert, Smooth",
    category: "Sculpt & Shaders",
    modalModifiers:
      "Supports X / Y / Z mirror symmetry; subdivide or voxel_remesh dense meshes first",
    engineBehavior:
      "Dynamic BVH ray-picks brush radius, uploads dirty vertex slices live, and commits one O(changed_verts) undo delta on release.",
    mcpEquivalent: "dcc_sculpt_stroke",
  },
  {
    keys: "Shift+A / Right-Click",
    action: "Add Node in Shader Nodes Editor",
    category: "Sculpt & Shaders",
    modalModifiers: "Typed Float, Vec2, Vec3, Vec4 sockets; refuses graph loops",
    engineBehavior:
      "Topologically compiles PBR material DAG into WGSL and hot-reloads wgpu::RenderPipeline (magenta error fallback).",
    mcpEquivalent: "dcc_material_graph",
  },
];

const CATEGORIES = [
  "All",
  "Mode & Select",
  "Transform",
  "Topology",
  "Sculpt & Shaders",
] as const;

export function StudioKeymapExplorer() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [activeKeys, setActiveKeys] = useState<string>("E / I");

  const visible = SHORTCUTS.filter(
    (s) => category === "All" || s.category === category
  );
  const current =
    visible.find((s) => s.keys === activeKeys) ?? visible[0] ?? SHORTCUTS[0];

  return (
    <div className="overflow-hidden rounded-lg border border-line-strong bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-canvas px-4 py-3">
        <div className="font-display text-sm font-semibold text-ink">
          Interactive 3D Studio Keymap & Modal Tool Inspector
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                aria-pressed={active}
                className={`rounded px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  active
                    ? "bg-accent font-semibold text-accent-ink"
                    : "border border-line bg-surface text-ink-secondary hover:text-ink"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid divide-y divide-line lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        <div className="grid gap-1.5 p-3 sm:grid-cols-2 lg:col-span-7">
          {visible.map((item) => {
            const isSel = item.keys === current.keys;
            return (
              <button
                key={item.keys}
                type="button"
                onClick={() => setActiveKeys(item.keys)}
                aria-pressed={isSel}
                className={`flex flex-col justify-between rounded border p-3 text-left transition-colors ${
                  isSel
                    ? "border-accent bg-raised text-ink"
                    : "border-line bg-canvas text-ink-secondary hover:border-line-strong hover:text-ink"
                }`}
              >
                <kbd className="inline-block w-fit rounded border border-line-strong bg-surface px-2 py-0.5 font-mono text-xs font-semibold text-accent">
                  {item.keys}
                </kbd>
                <span className="mt-2 text-xs font-medium text-ink">
                  {item.action}
                </span>
              </button>
            );
          })}
        </div>

        <div className="space-y-3.5 p-5 lg:col-span-5">
          <div>
            <kbd className="rounded border border-accent/50 bg-accent-dim px-2.5 py-1 font-mono text-xs font-semibold text-accent">
              {current.keys}
            </kbd>
            <h3 className="mt-2.5 text-base font-semibold text-ink">
              {current.action}
            </h3>
          </div>

          <dl className="space-y-3 border-t border-line-subtle pt-3 text-xs">
            <div>
              <dt className="font-mono text-[11px] text-ink-muted">
                Modal Constraints & Pointer Controls
              </dt>
              <dd className="mt-0.5 leading-relaxed text-ink">
                {current.modalModifiers}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] text-ink-muted">
                aether_dcc Kernel Behavior
              </dt>
              <dd className="mt-0.5 leading-relaxed text-ink-secondary">
                {current.engineBehavior}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] text-ink-muted">
                MCP Automation Equivalent
              </dt>
              <dd className="mt-0.5 font-mono text-accent">
                {current.mcpEquivalent}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
