export type WorkflowNodeKind =
  | "trigger"
  | "core"
  | "gpu"
  | "simulation"
  | "output"
  | "guard";

export interface WorkflowNode {
  id: string;
  title: string;
  subtitle: string;
  kind: WorkflowNodeKind;
  crateName: string;
  x: number;
  y: number;
  inputs: string[];
  outputs: string[];
  summary: string;
  details: string;
  payloadTitle: string;
  payloadLanguage: "rust" | "sh" | "json" | "text";
  payloadCode: string;
  docHref: string;
  docLabel: string;
  sourcePath: string;
  sourceLabel: string;
  caveat?: string;
}

export interface WorkflowEdge {
  id: string;
  from: string;
  to: string;
  label: string;
}

export interface WorkflowBlueprint {
  id: string;
  shortLabel: string;
  title: string;
  summary: string;
  primaryDocHref: string;
  primaryDocLabel: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export const WORKFLOW_BLUEPRINTS: WorkflowBlueprint[] = [
  {
    id: "command-bus",
    shortLabel: "CommandBus & ECS",
    title: "Deterministic Scene Mutation & CommandBus Pipeline",
    summary:
      "How interactive editor panels, gameplay scripts, and external MCP clients converge on one serializable CommandBus without corrupting undo history.",
    primaryDocHref: "/docs/editor/overview#command-bus-architecture",
    primaryDocLabel: "Editor Workspace & ECS Architecture",
    nodes: [
      {
        id: "ui-actions",
        title: "Editor UI Widgets",
        subtitle: "egui 0.38 · Dock Panels",
        kind: "trigger",
        crateName: "aether_ui",
        x: 40,
        y: 44,
        inputs: [],
        outputs: ["UiAction"],
        summary: "Reads Scene & EditorState; never mutates entities in widget callbacks.",
        details:
          "Gizmo drags, Inspector edits, and Studio shelf clicks push typed UiAction values into state.actions during each frame.",
        payloadTitle: "crates/aether_ui/src/lib.rs invariant",
        payloadLanguage: "rust",
        payloadCode: `// EditorUi::show queues actions instead of mutating Scene directly:
state.actions.push(UiAction::SaveThen(PendingStep::OpenScene));`,
        docHref: "/docs/editor/overview#workspace-modes-and-panels",
        docLabel: "Workspace Layouts & Dock Panels",
        sourcePath: "crates/aether_ui/src/layout.rs",
        sourceLabel: "crates/aether_ui/src/layout.rs",
      },
      {
        id: "mcp-queue",
        title: "MCP AgentQueue",
        subtitle: "stdio & 127.0.0.1:7878",
        kind: "trigger",
        crateName: "aether_agent",
        x: 40,
        y: 204,
        inputs: [],
        outputs: ["MutateParams"],
        summary: "Carries JSON-RPC tool requests safely onto the main engine thread.",
        details:
          "Multi-command scene_mutate payloads combine into EngineCommand::Batch so either all edits succeed as one undo step or none apply.",
        payloadTitle: "Atomic batch wrapper in protocol.rs",
        payloadLanguage: "rust",
        payloadCode: `EngineCommand::Batch {
    label: "3 agent edits".to_owned(),
    commands,
}`,
        docHref: "/docs/automation/native-mcp#mcp-tool-catalog",
        docLabel: "Native MCP Tool Catalog",
        sourcePath: "crates/aether_agent/src/protocol.rs",
        sourceLabel: "crates/aether_agent/src/protocol.rs",
      },
      {
        id: "script-sandbox",
        title: "Rhai WorldView",
        subtitle: "Command-Bus Sandbox",
        kind: "simulation",
        crateName: "aether_script",
        x: 40,
        y: 364,
        inputs: [],
        outputs: ["EngineCommand"],
        summary: "Gameplay scripts inspect WorldView and queue deterministic mutations.",
        details:
          "Spawning, despawning, and property edits route through the same command pipeline so Play-in-Editor stop/restore stays clean.",
        payloadTitle: "examples/scripts/Player.rhai spawn call",
        payloadLanguage: "rust",
        payloadCode: `scene.spawn(#{
    mesh: "sphere",
    scale: 0.3,
    body: #{ restitution: 0.7 },
    position: vec3(0, 6, 0)
});`,
        docHref: "/docs/gameplay/physics-audio-scripting#rhai-scripting-api",
        docLabel: "Rhai & Visual Scripting API",
        sourcePath: "examples/scripts/Player.rhai",
        sourceLabel: "examples/scripts/Player.rhai",
      },
      {
        id: "command-bus-hub",
        title: "aether_core::CommandBus",
        subtitle: "Single Mutation Gatekeeper",
        kind: "core",
        crateName: "aether_core",
        x: 430,
        y: 204,
        inputs: ["CommandSource", "EngineCommand"],
        outputs: ["DispatchReport", "Revision u64"],
        summary: "Validates, executes, tags CommandSource, and records undo deltas.",
        details:
          "Direct mutation methods on Scene are private to aether_core. Unsaved user work is protected from accidental LoadScene replacement.",
        payloadTitle: "CommandBus::dispatch signature",
        payloadLanguage: "rust",
        payloadCode: `let report = bus.dispatch(CommandSource::Agent, command)?;
// report.created: Vec<EntityId>, bus.revision(): u64`,
        docHref: "/docs/editor/overview#command-bus-architecture",
        docLabel: "Command-Bus Invariant",
        sourcePath: "ARCHITECTURE.md",
        sourceLabel: "ARCHITECTURE.md",
      },
      {
        id: "hecs-world",
        title: "hecs Archetype ECS",
        subtitle: "Meters · Y-up · -Z Forward",
        kind: "core",
        crateName: "aether_core",
        x: 820,
        y: 112,
        inputs: ["Validated Delta"],
        outputs: ["Live World State"],
        summary: "SoA archetype tables driving rendering, XPBD physics, and spatial audio.",
        details:
          "Stores transforms (glam 0.34), hierarchy, lights, cameras, PBR material bindings, BMesh handles, and Gaussian splat buffers.",
        payloadTitle: "Scene coordinate conventions",
        payloadLanguage: "text",
        payloadCode: `Units:          Meters (1.0 = 1 m)
Up Axis:        +Y
Camera / Light: Local -Z forward
Color Space:    Linear RGB`,
        docHref: "/docs/editor/overview",
        docLabel: "Editor & ECS Overview",
        sourcePath: "Cargo.toml",
        sourceLabel: "Cargo.toml",
      },
      {
        id: "scene-persistence",
        title: ".aether Scene & Undo Log",
        subtitle: "SceneDocument JSON",
        kind: "output",
        crateName: "aether_core",
        x: 820,
        y: 304,
        inputs: ["Revision u64"],
        outputs: [".aether File", "scripts/ Mirror"],
        summary: "Serializes deterministic JSON scenes and mirrors desktop .rhai files.",
        details:
          "Every manual edit or agent batch becomes one Ctrl+Z step; desktop saves mirror entity scripts to a sibling scripts/ folder for hot-reload.",
        payloadTitle: "Open a saved .aether document",
        payloadLanguage: "sh",
        payloadCode: `cargo run --release -p aether_editor -- examples/coin_hunt.aether`,
        docHref: "/docs/getting-started/first-scene#open-coin-hunt",
        docLabel: "Your First Scene: Coin Hunt",
        sourcePath: "examples/coin_hunt.aether",
        sourceLabel: "examples/coin_hunt.aether",
      },
    ],
    edges: [
      { id: "e1", from: "ui-actions", to: "command-bus-hub", label: "Editor" },
      { id: "e2", from: "mcp-queue", to: "command-bus-hub", label: "Agent" },
      { id: "e3", from: "script-sandbox", to: "command-bus-hub", label: "Script" },
      { id: "e4", from: "command-bus-hub", to: "hecs-world", label: "Apply ECS" },
      { id: "e5", from: "command-bus-hub", to: "scene-persistence", label: "Undo + Save" },
    ],
  },
  {
    id: "studio-pipeline",
    shortLabel: "3D Studio -> WGSL",
    title: "3D Studio: Arena BMesh, Sculpting & WGSL Material Compiler",
    summary:
      "Follow a procedural primitive from SlotMap Half-Edge modeling and BVH sculpting through n-gon tessellation, PBR shader graph compilation, and .glb export.",
    primaryDocHref: "/docs/editor/3d-studio",
    primaryDocLabel: "3D Studio: Modeling, Sculpting & Materials",
    nodes: [
      {
        id: "modal-input",
        title: "Studio Shelf & Modal Ops",
        subtitle: "Tab · E · I · Ctrl+B · Ctrl+R",
        kind: "trigger",
        crateName: "aether_ui",
        x: 40,
        y: 196,
        inputs: [],
        outputs: ["EngineCommand::Dcc"],
        summary: "212 px tool shelf, keyboard modal tools, or MCP dcc_edit_mesh.",
        details:
          "Supports X/Y/Z axis constraints, scroll-wheel segment counts, exact numeric typing, and box/loop selection.",
        payloadTitle: "Modal modeling keys",
        payloadLanguage: "text",
        payloadCode: `Tab: Edit Mode · 1/2/3: Vert/Edge/Face
E: Extrude · I: Inset · Ctrl+B: Bevel · Ctrl+R: Loop Cut
X/Y/Z: Axis constraint · Esc / Right-Click: Cancel`,
        docHref: "/docs/editor/3d-studio#shortcuts-and-modal-tools",
        docLabel: "3D Studio Keyboard & Modal Reference",
        sourcePath: "README.md",
        sourceLabel: "README.md#3d-studio",
      },
      {
        id: "bmesh-arena",
        title: "SlotMap BMesh Kernel",
        subtitle: "VertId · EdgeId · LoopId · FaceId",
        kind: "core",
        crateName: "aether_dcc",
        x: 340,
        y: 92,
        inputs: ["Euler Operators"],
        outputs: ["Validated N-Gons"],
        summary: "Generational arena topology with zero raw pointers or Rc<RefCell>.",
        details:
          "Atomic Euler operators (make_vert, split_edge, make_face) preserve topological invariants verified by validate_topology().",
        payloadTitle: "DCC_SPEC.md topology invariant",
        payloadLanguage: "rust",
        payloadCode: `// Validated in every unit test:
mesh.validate_topology() -> Result<(), TopologyError>`,
        docHref: "/docs/editor/3d-studio#arena-bmesh-kernel",
        docLabel: "Arena-Based BMesh Topology",
        sourcePath: "DCC_SPEC.md",
        sourceLabel: "DCC_SPEC.md",
      },
      {
        id: "bvh-sculpt",
        title: "BVH Sculpt & Stroke Delta",
        subtitle: "O(changed_verts) Undo",
        kind: "simulation",
        crateName: "aether_dcc",
        x: 340,
        y: 312,
        inputs: ["Brush Ray + Radius"],
        outputs: ["Dirty Vertex Ranges"],
        summary: "Dynamic BVH picking, X/Y/Z symmetry, and partial GPU buffer uploads.",
        details:
          "Accumulates vertex deltas across StrokeBegin -> StrokeSample -> StrokeEnd, committing one compressed undo step on pointer release.",
        payloadTitle: "Sculpt workflow note",
        payloadLanguage: "text",
        payloadCode: `[ / ]: Brush radius · Ctrl: Invert · Shift: Smooth
Tip: Subdivide or voxel_remesh before sculpting dense detail.`,
        docHref: "/docs/editor/3d-studio#sculpting-materials-glb",
        docLabel: "Sculpting & Compressed Undo",
        sourcePath: "DCC_SPEC.md",
        sourceLabel: "DCC_SPEC.md",
      },
      {
        id: "tessellator-uv",
        title: "Tessellator & LSCM UVs",
        subtitle: "Zero Per-Frame Heap Alloc",
        kind: "gpu",
        crateName: "aether_dcc",
        x: 640,
        y: 92,
        inputs: ["Dirty N-Gons"],
        outputs: ["GPU Index/Vertex", "UV Islands"],
        summary: "Triangulates convex fans & concave ear-clips; unwraps seam UVs (U).",
        details:
          "Entering Studio UV mode automatically brings the UV editor dock tab to the front for seam and atlas inspection.",
        payloadTitle: "MCP batch mesh edit + UV unwrap",
        payloadLanguage: "json",
        payloadCode: `{
  "tool": "dcc_edit_mesh",
  "ops": ["extrude", "bevel", "subdivide", "unwrap_uv"]
}`,
        docHref: "/docs/editor/3d-studio#sculpting-materials-glb",
        docLabel: "UV Unwrapping & Tessellation",
        sourcePath: "crates/aether_dcc",
        sourceLabel: "crates/aether_dcc",
      },
      {
        id: "pbr-dag",
        title: "PBR Shader Node DAG",
        subtitle: "Topological WGSL Compiler",
        kind: "gpu",
        crateName: "aether_dcc",
        x: 640,
        y: 312,
        inputs: ["Float · Vec2 · Vec3 · Vec4"],
        outputs: ["WGSL Fragment Entry"],
        summary: "Refuses graph cycles and hot-reloads wgpu::RenderPipeline on edit.",
        details:
          "Compiles typed sockets into deterministic WGSL injected into aether_render, with diagnostic magenta fallback on error.",
        payloadTitle: "Shader nodes editor shortcut",
        payloadLanguage: "text",
        payloadCode: `Shift+A / Right-Click -> Add Node
Cycle check on edge insert -> Topological WGSL compile`,
        docHref: "/docs/editor/3d-studio#sculpting-materials-glb",
        docLabel: "PBR Node DAG -> WGSL",
        sourcePath: "DCC_SPEC.md",
        sourceLabel: "DCC_SPEC.md",
      },
      {
        id: "viewport-and-glb",
        title: "wgpu Viewport & .glb Export",
        subtitle: "exports/ Non-Overwriting",
        kind: "output",
        crateName: "aether_dcc",
        x: 930,
        y: 196,
        inputs: ["Mesh Buffers", "WGSL Pipeline"],
        outputs: ["Live PBR Mesh", "exports/*.glb"],
        summary: "Renders live in-scene and exports binary glTF 2.0 files safely.",
        details:
          "dcc_export_glb writes to exports/ next to the saved scene (or returns base64 if unsaved) and never overwrites existing files.",
        payloadTitle: "GLB material baking behavior",
        payloadLanguage: "text",
        payloadCode: `Output: <scene_dir>/exports/<name>.glb
Note: Procedural shader graph sockets export as flat PBR values.`,
        docHref: "/docs/editor/3d-studio#sculpting-materials-glb",
        docLabel: "Safe Binary glTF Export",
        sourcePath: "crates/aether_agent/src/server.rs",
        sourceLabel: "crates/aether_agent/src/server.rs",
      },
    ],
    edges: [
      { id: "s1", from: "modal-input", to: "bmesh-arena", label: "Edit Mode" },
      { id: "s2", from: "modal-input", to: "bvh-sculpt", label: "Sculpt Mode" },
      { id: "s3", from: "bmesh-arena", to: "tessellator-uv", label: "Dirty faces" },
      { id: "s4", from: "bvh-sculpt", to: "tessellator-uv", label: "Vertex slice" },
      { id: "s5", from: "tessellator-uv", to: "viewport-and-glb", label: "Triangles + UVs" },
      { id: "s6", from: "pbr-dag", to: "viewport-and-glb", label: "Hot WGSL" },
    ],
  },
  {
    id: "render-graph",
    shortLabel: "wgpu RenderGraph",
    title: "Tiered GPU-Driven RenderGraph, Visibility Buffer & 3DGS",
    summary:
      "Inspect how aether_render probes wgpu 30 adapter limits at startup and executes zero-allocation frame passes across Tier 0, Tier 1, Tier 2, and Gaussian Splats.",
    primaryDocHref: "/docs/rendering/tiers-and-capabilities",
    primaryDocLabel: "Renderer Tiers, Visibility Buffer & 3DGS",
    nodes: [
      {
        id: "adapter-probe",
        title: "wgpu::Adapter Probe",
        subtitle: "Auto RenderTier Selection",
        kind: "trigger",
        crateName: "aether_render",
        x: 36,
        y: 196,
        inputs: [],
        outputs: ["RenderTier (0 | 1 | 2)"],
        summary: "Inspects adapter.features() & limits(); overridable in Renderer tab.",
        details:
          "Pre-allocates per-frame ring buffers and indirect argument buffers at init/resize for zero Vec heap allocations inside render_frame().",
        payloadTitle: "Run local GPU adapter benchmark",
        payloadLanguage: "sh",
        payloadCode: `cargo test --release -p aether_render --test speed -- --ignored --nocapture`,
        docHref: "/docs/rendering/tiers-and-capabilities#hardware-render-tiers",
        docLabel: "Hardware Tier Auto-Detection",
        sourcePath: "RENDER_SPEC.md",
        sourceLabel: "RENDER_SPEC.md",
      },
      {
        id: "tier0-forward",
        title: "Tier 0: Forward+ Clustered",
        subtitle: "WebGPU & Integrated GPUs",
        kind: "gpu",
        crateName: "aether_render",
        x: 332,
        y: 28,
        inputs: ["Base WebGPU"],
        outputs: ["Shaded Color"],
        summary: "Clustered PBR, 2-cascade shadow maps, SH/probe GI, and TAA.",
        details:
          "Requires zero MULTI_DRAW_INDIRECT or TEXTURE_BINDING_ARRAY support so exported games run cleanly in WebGPU browsers.",
        payloadTitle: "Tier 0 capability baseline",
        payloadLanguage: "text",
        payloadCode: `Draws:   Standard vertex/index buffers
Shadows: 2-cascade directional CSM
GI/AA:   SH probe ambient + Temporal AA`,
        docHref: "/docs/rendering/tiers-and-capabilities#hardware-render-tiers",
        docLabel: "Tier 0 WebGPU Pipeline",
        sourcePath: "RENDER_SPEC.md",
        sourceLabel: "RENDER_SPEC.md",
      },
      {
        id: "tier1-visbuffer",
        title: "Tier 1: Meshlets & VisBuffer",
        subtitle: "64 Verts · 124 Tris · Rg32Uint",
        kind: "gpu",
        crateName: "aether_render",
        x: 332,
        y: 196,
        inputs: ["Indirect Draw"],
        outputs: ["Rg32Uint IDs", "SSGI"],
        summary: "Compute frustum/cone + Hi-Z occlusion culling into packed visibility IDs.",
        details:
          "Full-screen deferred resolve reconstructs analytical barycentrics and dpdx/dpdy derivatives from storage buffers before shading.",
        payloadTitle: "Visibility buffer bit layout",
        payloadLanguage: "rust",
        payloadCode: `// Rg32Uint visibility target + 16-byte #[repr(C)] Pod storage:
// packed_id = instance_id | meshlet_id | tri_id`,
        docHref: "/docs/rendering/tiers-and-capabilities#render-graph-and-alignment",
        docLabel: "Visibility Buffer & WGSL Alignment",
        sourcePath: "shaders",
        sourceLabel: "shaders/",
      },
      {
        id: "tier2-restir",
        title: "Tier 2: LOD, ReSTIR & Fog",
        subtitle: "Discrete Desktop Default",
        kind: "gpu",
        crateName: "aether_render",
        x: 332,
        y: 364,
        inputs: ["Full Compute"],
        outputs: ["ReSTIR Reservoirs", "Froxel Fog"],
        summary: "Virtualized meshlet LOD DAGs, temporal/spatial ReSTIR GI, volumetric fog.",
        details:
          "Fog settings save inside the .aether scene while quality tier overrides persist for the active editor session.",
        payloadTitle: "Configure Tier 2 via MCP",
        payloadLanguage: "json",
        payloadCode: `{
  "tool": "render_set_config",
  "tier": 2,
  "global_illumination": true,
  "fog_density": 0.02,
  "taa": true
}`,
        docHref: "/docs/rendering/tiers-and-capabilities#hardware-render-tiers",
        docLabel: "Tier 2 ReSTIR GI & Volumetrics",
        sourcePath: "RESEARCH_PAPERS.md",
        sourceLabel: "RESEARCH_PAPERS.md",
      },
      {
        id: "splat-import",
        title: "3D Gaussian Splatting",
        subtitle: ".ply & .splat Radiance",
        kind: "core",
        crateName: "aether_render",
        x: 636,
        y: 364,
        inputs: [".ply / .splat"],
        outputs: ["Sorted Splats"],
        summary: "Composites scanned radiance splats alongside standard PBR geometry.",
        details:
          "Import via File > Import Gaussian splats or MCP render_import_3dgs.",
        caveat:
          "Current v0.1.0 splats render base color only, are unlit, cast no shadows, and embed in .aether at ~45 MB per 1M splats.",
        payloadTitle: "3DGS scene storage",
        payloadLanguage: "text",
        payloadCode: `Menu: File > Import Gaussian splats (.ply, .splat)
MCP:  render_import_3dgs
Size: ~45 MB per 1,000,000 splats in .aether`,
        docHref: "/docs/rendering/tiers-and-capabilities#gaussian-splatting",
        docLabel: "3D Gaussian Splatting Scope",
        sourcePath: "README.md",
        sourceLabel: "README.md#rendering",
      },
      {
        id: "frame-resolve",
        title: "TAA Composite & Frame Stats",
        subtitle: "Naga-Validated WGSL",
        kind: "output",
        crateName: "aether_render",
        x: 940,
        y: 196,
        inputs: ["Lighting + Fog", "Splats"],
        outputs: ["Swapchain / PNG", "Pass Timings"],
        summary: "Outputs final linear-to-sRGB frame and updates Renderer profiler stats.",
        details:
          "Every WGSL module is validated by naga in cargo test. Note: hardware GPU timestamp queries are unavailable in browsers.",
        payloadTitle: "Read rolling render stats via MCP",
        payloadLanguage: "json",
        payloadCode: `{
  "tool": "render_get_stats",
  "returns": ["frame_ms", "pass_gpu_ms", "culled_meshlets", "vram_mb"]
}`,
        docHref: "/docs/rendering/tiers-and-capabilities",
        docLabel: "Rendering & Profiler Guide",
        sourcePath: "crates/aether_render",
        sourceLabel: "crates/aether_render",
      },
    ],
    edges: [
      { id: "r1", from: "adapter-probe", to: "tier0-forward", label: "Tier 0" },
      { id: "r2", from: "adapter-probe", to: "tier1-visbuffer", label: "Tier 1" },
      { id: "r3", from: "adapter-probe", to: "tier2-restir", label: "Tier 2" },
      { id: "r4", from: "tier0-forward", to: "frame-resolve", label: "Forward+" },
      { id: "r5", from: "tier1-visbuffer", to: "frame-resolve", label: "VisResolve" },
      { id: "r6", from: "tier2-restir", to: "frame-resolve", label: "ReSTIR + Fog" },
      { id: "r7", from: "splat-import", to: "frame-resolve", label: "3DGS Pass" },
    ],
  },
  {
    id: "gameplay-loop",
    shortLabel: "Physics, Audio & Rhai",
    title: "60 Hz XPBD Physics, Lock-Free Spatial Audio & Live Rhai Hot-Reload",
    summary:
      "Trace a gameplay tick across Play-in-Editor, hot-reloaded Rhai / visual node scripts, 4–8 substep XPBD collision solving, and lock-free SPSC 3D audio.",
    primaryDocHref: "/docs/gameplay/physics-audio-scripting",
    primaryDocLabel: "Physics, Spatial Audio & Rhai Scripting",
    nodes: [
      {
        id: "pie-and-watcher",
        title: "Play-in-Editor & notify Watcher",
        subtitle: "Play · Pause · Step (1/60s) · Stop",
        kind: "trigger",
        crateName: "aether_game",
        x: 40,
        y: 196,
        inputs: [],
        outputs: ["Tick Trigger", "Hot .rhai Source"],
        summary: "Snapshots pre-play scene state and watches scripts/ for <5 ms reloads.",
        details:
          "Clicking Stop restores entity transforms to pre-play state while preserving every script edit saved during play.",
        caveat: "Script debugging logs runtime output via log.info(), but interactive breakpoints are not yet supported in v0.1.0.",
        payloadTitle: "Step exact physics ticks via MCP",
        payloadLanguage: "json",
        payloadCode: `{
  "tool": "pie_control",
  "action": "step",
  "step_frames": 60
}`,
        docHref: "/docs/getting-started/first-scene#inspect-and-hot-reload",
        docLabel: "Play-in-Editor & Live Hot-Reload",
        sourcePath: "SIMULATION_SPEC.md",
        sourceLabel: "SIMULATION_SPEC.md",
      },
      {
        id: "rhai-ast",
        title: "Rhai 1.28 & Visual Logic DAG",
        subtitle: "Identical Desktop + wasm32",
        kind: "simulation",
        crateName: "aether_script",
        x: 350,
        y: 196,
        inputs: ["Input Axes", "Collision Hits"],
        outputs: ["Walk / Impulse", "Synth Events"],
        summary: "Visual logic nodes compile directly to Rhai ASTs preserving this.* state.",
        details:
          "Exposes on_start(), on_fixed_update(dt), on_collision_enter(hit), and on_key_pressed(key).",
        payloadTitle: "examples/scripts/Camera.rhai",
        payloadLanguage: "rust",
        payloadCode: `let offset = vec3(0, 5, 8);

fn on_fixed_update(dt) {
    let player = scene.find("Player");
    if player == () { return; }
    let target = player.get_position() + this.offset;
    entity.set_position(lerp(entity.get_position(), target, 0.1));
    entity.look_at(player.get_position() + vec3(0, 0.5, 0));
}`,
        docHref: "/docs/gameplay/physics-audio-scripting#rhai-scripting-api",
        docLabel: "Complete Verified Rhai API",
        sourcePath: "examples/scripts/Camera.rhai",
        sourceLabel: "examples/scripts/Camera.rhai",
      },
      {
        id: "xpbd-solver",
        title: "60 Hz XPBD Unified Solver",
        subtitle: "4–8 Substeps · Zero Tick Alloc",
        kind: "simulation",
        crateName: "aether_physics",
        x: 660,
        y: 84,
        inputs: ["dt = 1/60s (max 0.1s)"],
        outputs: ["prev_pose / curr_pose", "Hit Manifolds"],
        summary: "Solves rigid bodies, cloth/jelly soft bodies, characters, and 5 joint types.",
        details:
          "Moving concave BMesh geometry splits automatically into cached compound convex hulls.",
        caveat: "High-speed small physics bodies may tunnel through thin colliders in v0.1.0.",
        payloadTitle: "Collider debug overlay color legend",
        payloadLanguage: "text",
        payloadCode: `Green:  Awake dynamic body     Grey:   Sleeping body
Blue:   Static collider        Yellow: Trigger sensor`,
        docHref: "/docs/gameplay/physics-audio-scripting#xpbd-physics",
        docLabel: "Deterministic 60 Hz XPBD Physics",
        sourcePath: "SIMULATION_SPEC.md",
        sourceLabel: "SIMULATION_SPEC.md",
      },
      {
        id: "spsc-audio",
        title: "Lock-Free SPSC 3D Audio",
        subtitle: "rtrb -> cpal / Web Audio",
        kind: "simulation",
        crateName: "aether_audio",
        x: 660,
        y: 312,
        inputs: ["AudioCommand Ring"],
        outputs: ["Spatial Mix + Reverb"],
        summary: "Zero heap alloc, zero Mutex, and zero file I/O on the real-time DSP thread.",
        details:
          "Plays .wav/.ogg assets and procedural synthesizer presets (jump, pickup) with attenuation, stereo panning, and Doppler shift.",
        payloadTitle: "Trigger spatial synth preset in Rhai",
        payloadLanguage: "rust",
        payloadCode: `audio.play_synth("pickup", hit.point);
audio.play_3d("crate_hit.ogg", entity.get_position(), 0.85);`,
        docHref: "/docs/gameplay/physics-audio-scripting#spatial-audio",
        docLabel: "Lock-Free Spatial Audio",
        sourcePath: "crates/aether_audio",
        sourceLabel: "crates/aether_audio",
      },
      {
        id: "interpolated-present",
        title: "Interpolated Frame & Debug Lines",
        subtitle: "120+ FPS Visual Smoothness",
        kind: "output",
        crateName: "aether_game",
        x: 940,
        y: 196,
        inputs: ["Pose Blend", "DSP Stream"],
        outputs: ["Rendered Gameplay"],
        summary: "Interpolates between prev_pose and curr_pose for smooth high-refresh display.",
        details:
          "Shared aether_game runtime executes identically inside Play-in-Editor and standalone exported player builds.",
        payloadTitle: "Launch Coin Hunt sample",
        payloadLanguage: "sh",
        payloadCode: `cargo run --release -p aether_editor -- examples/coin_hunt.aether`,
        docHref: "/docs/getting-started/first-scene",
        docLabel: "Coin Hunt Walkthrough",
        sourcePath: "crates/aether_game",
        sourceLabel: "crates/aether_game",
      },
    ],
    edges: [
      { id: "g1", from: "pie-and-watcher", to: "rhai-ast", label: "<5 ms reload" },
      { id: "g2", from: "rhai-ast", to: "xpbd-solver", label: "Forces & walk" },
      { id: "g3", from: "rhai-ast", to: "spsc-audio", label: "rtrb SPSC" },
      { id: "g4", from: "xpbd-solver", to: "interpolated-present", label: "Pose lerp" },
      { id: "g5", from: "spsc-audio", to: "interpolated-present", label: "3D PCM" },
    ],
  },
  {
    id: "export-and-vm",
    shortLabel: "Export & VM Lab",
    title: ".aetherpak Asset Cooking, 7-Target Exporter & Device/VM Soak Lab",
    summary:
      "See how aether_build strips editor crates to package standalone games across 7 targets while aether_vm enforces FPS, P99, and RAM budgets on virtual devices.",
    primaryDocHref: "/docs/build/exporting-games",
    primaryDocLabel: "Exporting Games & Target Matrix",
    nodes: [
      {
        id: "scene-input",
        title: "Saved .aether Project",
        subtitle: "Editor or `aether` CLI",
        kind: "trigger",
        crateName: "aether_cli",
        x: 40,
        y: 196,
        inputs: [],
        outputs: ["SceneDocument"],
        summary: "Triggered via File > Export project, `aether build`, `aether test`, or MCP.",
        details:
          "Run `aether targets` or `aether profiles` first to inspect host compiler and emulator readiness.",
        payloadTitle: "Inspect host targets & VM profiles",
        payloadLanguage: "sh",
        payloadCode: `cargo run --release --bin aether -- targets
cargo run --release --bin aether -- profiles`,
        docHref: "/docs/reference/cli#aether-cli-usage",
        docLabel: "Headless CLI Reference",
        sourcePath: "apps/aether_cli/src/lib.rs",
        sourceLabel: "apps/aether_cli/src/lib.rs",
      },
      {
        id: "asset-cooker",
        title: "aether_build::cook",
        subtitle: "SHA-256 .aetherpak Archive",
        kind: "core",
        crateName: "aether_build",
        x: 330,
        y: 196,
        inputs: ["BMesh / GLB / WGSL / Rhai"],
        outputs: ["Memory-Mapped .aetherpak"],
        summary: "Bakes meshlets, convex hull caches, GPU textures, and Naga-checked WGSL.",
        details:
          "Caches intermediate cooked assets in .aether/ using SHA-256 content hashes for fast incremental rebuilds.",
        payloadTitle: "DEPLOY_AND_VM_SPEC.md archive layout",
        payloadLanguage: "text",
        payloadCode: `Cache:  <scene_dir>/.aether/ (SHA-256 incremental)
Bundle: Memory-mappable .aetherpak (memmap2)`,
        docHref: "/docs/build/exporting-games#standalone-runtime-and-cooking",
        docLabel: "Stripped Runtime & .aetherpak Cooking",
        sourcePath: "DEPLOY_AND_VM_SPEC.md",
        sourceLabel: "DEPLOY_AND_VM_SPEC.md",
      },
      {
        id: "thin-runtime",
        title: "Thin aether_runtime Build",
        subtitle: "7 Export Targets · Zero Docker",
        kind: "output",
        crateName: "aether_runtime",
        x: 640,
        y: 76,
        inputs: [".aetherpak", "BuildTarget"],
        outputs: ["export/* Package"],
        summary: "Strips aether_ui, aether_dcc, and aether_agent from player binaries.",
        details:
          "Targets windows-x64, linux-x64/arm64 (glibc 2.28+ via cargo-zigbuild), web-wasm, android-apk (16 KB page-aligned), macos-universal, and ios-project.",
        caveat:
          "v0.1.0 caveats: Android APKs are debug-signed only without touch controls; macOS/iOS pipelines are not yet verified on physical Apple hardware.",
        payloadTitle: "Export a standalone release build",
        payloadLanguage: "sh",
        payloadCode: `cargo run --release --bin aether -- build \\
  --target windows-x64 --release examples/coin_hunt.aether`,
        docHref: "/docs/build/exporting-games#export-targets-matrix",
        docLabel: "7-Target Export Matrix & Caveats",
        sourcePath: "apps/aether_runtime/Cargo.toml",
        sourceLabel: "apps/aether_runtime/Cargo.toml",
      },
      {
        id: "vm-runners",
        title: "aether_vm Device Runners",
        subtitle: "QEMU · Android AVD · Playwright",
        kind: "simulation",
        crateName: "aether_vm",
        x: 640,
        y: 316,
        inputs: ["--telemetry Build", "5 Profiles"],
        outputs: ["JSON-Line Telemetry", "PNG"],
        summary: "Boots unattended soak runs with hard wall-clock timeouts and process cleanup.",
        details:
          "Covers linux-low-end-4gb (llvmpipe), linux-mid-venus-vulkan, android-mid-arm64, web-desktop-webgpu, and web-mobile-throttled (4× CPU slowdown).",
        payloadTitle: "Telemetry stream emitted every second",
        payloadLanguage: "json",
        payloadCode: `{
  "tick": 600,
  "fps": 61.4,
  "frame_ms_p99": 19.2,
  "ram_mb": 184.0,
  "vram_mb": 212.0,
  "draw_calls": 48,
  "panics": []
}`,
        docHref: "/docs/testing/device-vm-lab#calibrated-device-profiles",
        docLabel: "Device Profiles & Thresholds",
        sourcePath: "crates/aether_vm/src/profile.rs",
        sourceLabel: "crates/aether_vm/src/profile.rs",
      },
      {
        id: "regression-gate",
        title: "10% Regression Ledger",
        subtitle: ".aether/benchmarks.json",
        kind: "guard",
        crateName: "aether_vm",
        x: 930,
        y: 316,
        inputs: ["Avg FPS · P99 · Peak MiB"],
        outputs: ["Pass / Fail Verdict"],
        summary: "Flags frame times >10% slower than the median of the last 5 passing runs.",
        details:
          "Writes optional per-device screenshots (<profile>.png) when `--screenshots <FOLDER>` is supplied.",
        payloadTitle: "Run automated WebGPU soak test",
        payloadLanguage: "sh",
        payloadCode: `cargo run --release --bin aether -- test \\
  --profile web-desktop-webgpu --seconds 20 \\
  --screenshots ./captures examples/coin_hunt.aether`,
        docHref: "/docs/testing/device-vm-lab",
        docLabel: "Device & VM Lab Guide",
        sourcePath: "DEPLOY_AND_VM_SPEC.md",
        sourceLabel: "DEPLOY_AND_VM_SPEC.md",
      },
    ],
    edges: [
      { id: "b1", from: "scene-input", to: "asset-cooker", label: "Scene JSON" },
      { id: "b2", from: "asset-cooker", to: "thin-runtime", label: "aether build" },
      { id: "b3", from: "asset-cooker", to: "vm-runners", label: "aether test" },
      { id: "b4", from: "vm-runners", to: "regression-gate", label: "Metrics + PNG" },
    ],
  },
  {
    id: "mcp-automation",
    shortLabel: "Local MCP Loop",
    title: "Local Agent-First MCP Loop & Loopback Security Guard",
    summary:
      "How a local MCP client inspects scenes, models BMesh assets, steps Play-in-Editor, visually critiques PNG captures, and runs VM tests—100% locally.",
    primaryDocHref: "/docs/automation/native-mcp",
    primaryDocLabel: "Native MCP Server & Security Boundaries",
    nodes: [
      {
        id: "transport-guard",
        title: "Stdio / Loopback HTTP Guard",
        subtitle: "rmcp 3.17 · Origin Rejected",
        kind: "guard",
        crateName: "aether_agent",
        x: 40,
        y: 196,
        inputs: [],
        outputs: ["Verified Local Session"],
        summary: "Stdio (`--mcp-stdio`) or opt-in `127.0.0.1:7878/mcp` refusing browser Origins.",
        details:
          "HTTP MCP is disabled by default. When enabled, non-loopback interfaces are never bound and requests with an Origin header return 403 Forbidden.",
        payloadTitle: "Launch editor with local MCP",
        payloadLanguage: "sh",
        payloadCode: `# Direct stdio client registration:
aether_editor --mcp-stdio

# Opt-in loopback HTTP transport:
cargo run --release -p aether_editor -- --mcp-http`,
        docHref: "/docs/automation/native-mcp#transports-and-registration",
        docLabel: "MCP Transports & Security Policy",
        sourcePath: "SECURITY.md",
        sourceLabel: "SECURITY.md",
      },
      {
        id: "inspect-node",
        title: "1. scene_inspect",
        subtitle: "Read Hierarchy & Bounds",
        kind: "core",
        crateName: "aether_agent",
        x: 330,
        y: 84,
        inputs: ["InspectParams"],
        outputs: ["Structured Scene JSON"],
        summary: "Reads entity tree, transforms, materials, lights, world bounds, and undo state.",
        details:
          "Logs activity in the editor's Agent activity dock panel without modifying user camera or selection.",
        payloadTitle: "MCP instructions workflow",
        payloadLanguage: "text",
        payloadCode: `1. scene_inspect -> read world bounds & entities
2. scene_mutate / dcc_edit_mesh -> atomic undo step
3. viewport_capture -> verify framing & lighting`,
        docHref: "/docs/automation/native-mcp#mcp-tool-catalog",
        docLabel: "Scene & Viewport Tools",
        sourcePath: "crates/aether_agent/src/server.rs",
        sourceLabel: "crates/aether_agent/src/server.rs",
      },
      {
        id: "mutate-dcc-node",
        title: "2. Mutate, Model & Script",
        subtitle: "Atomic Undo Batch",
        kind: "core",
        crateName: "aether_agent",
        x: 330,
        y: 312,
        inputs: ["EngineCommands / Rhai"],
        outputs: ["Revision u64"],
        summary: "Runs scene_mutate, dcc_create_primitive, dcc_edit_mesh, or script_attach.",
        details:
          "If any operation in a multi-step call fails, zero changes are committed. Refuses LoadScene if open work is unsaved.",
        payloadTitle: "Unsaved-work guard in protocol.rs",
        payloadLanguage: "rust",
        payloadCode: `if params.loads_scene() && bus.is_dirty() {
    return Err("the open scene has unsaved changes; ask the user to save it first".into());
}`,
        docHref: "/docs/automation/native-mcp#mcp-tool-catalog",
        docLabel: "Atomic Undo & Unsaved-Work Guard",
        sourcePath: "crates/aether_agent/src/protocol.rs",
        sourceLabel: "crates/aether_agent/src/protocol.rs",
      },
      {
        id: "pie-capture-node",
        title: "3. pie_control & viewport_capture",
        subtitle: "16–4096 px Non-Intrusive PNG",
        kind: "gpu",
        crateName: "aether_agent",
        x: 640,
        y: 196,
        inputs: ["step_frames", "CaptureCamera"],
        outputs: ["Script Logs", "Base64 PNG"],
        summary: "Steps exact 1/60s simulation frames and renders off-camera PNG views.",
        details:
          "CaptureCamera renders from any [x, y, z] eye and target (FOV 1–170°) without moving the human user's active editor camera.",
        payloadTitle: "viewport_capture parameters",
        payloadLanguage: "json",
        payloadCode: `{
  "width": 1280,
  "height": 720,
  "camera": {
    "position": [6.0, 4.5, 9.0],
    "target": [0.0, 1.0, 0.0],
    "fov_y_degrees": 50
  },
  "show_grid": false
}`,
        docHref: "/docs/automation/native-mcp#mcp-tool-catalog",
        docLabel: "Viewport Capture & PIE Stepping",
        sourcePath: "crates/aether_agent/src/protocol.rs",
        sourceLabel: "crates/aether_agent/src/protocol.rs",
      },
      {
        id: "vm-export-node",
        title: "4. vm_test_run & build_export",
        subtitle: "Background Job Polling",
        kind: "output",
        crateName: "aether_agent",
        x: 930,
        y: 196,
        inputs: ["Saved Scene", "wait_seconds"],
        outputs: ["FPS / P99 / PNGs", "Release Archive"],
        summary: "Verifies performance on virtual devices and packages final player builds.",
        details:
          "Long compiles return status: running and a job ID if wait_seconds elapses, while exported games strip aether_agent completely.",
        payloadTitle: "Zero MCP footprint in player builds",
        payloadLanguage: "text",
        payloadCode: `Desktop Editor: Includes aether_agent (opt-in local server)
WebGPU Editor:  Omitted (browsers have no inbound sockets)
Exported Game:  Stripped (0 bytes in apps/aether_runtime)`,
        docHref: "/docs/automation/native-mcp",
        docLabel: "Native MCP Server Documentation",
        sourcePath: "crates/aether_agent/src/server.rs",
        sourceLabel: "crates/aether_agent/src/server.rs",
      },
    ],
    edges: [
      { id: "m1", from: "transport-guard", to: "inspect-node", label: "JSON-RPC" },
      { id: "m2", from: "inspect-node", to: "mutate-dcc-node", label: "Entity IDs" },
      { id: "m3", from: "mutate-dcc-node", to: "pie-capture-node", label: "Step + Render" },
      { id: "m4", from: "pie-capture-node", to: "vm-export-node", label: "Verified Scene" },
    ],
  },
];

export function getWorkflowBlueprint(id: string | null | undefined): WorkflowBlueprint {
  if (!id) return WORKFLOW_BLUEPRINTS[0];
  return (
    WORKFLOW_BLUEPRINTS.find((bp) => bp.id === id) ?? WORKFLOW_BLUEPRINTS[0]
  );
}
