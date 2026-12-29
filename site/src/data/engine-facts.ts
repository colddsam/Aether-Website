export interface SourceLink {
  label: string;
  path: string;
}

export interface FeatureSpecItem {
  label: string;
  value: string;
}

export interface FeatureGroup {
  slug: string;
  shortTitle: string;
  title: string;
  crateNames: string[];
  summary: string;
  problemSolved: string;
  benefit: string;
  capabilities: {
    heading: string;
    detail: string;
  }[];
  architectureNotes: string[];
  workflowSnippet: {
    title: string;
    language: string;
    code: string;
  };
  specs: FeatureSpecItem[];
  caveats?: string[];
  docSlug: string;
  docTitle: string;
  sourceLinks: SourceLink[];
}

export const KNOWN_LIMITATIONS_V010 = [
  {
    id: "apple-hardware",
    area: "macOS & iOS exports",
    summary:
      "macOS Universal (.app) and iOS Xcode export pipelines require a macOS host or CI runner and have not yet been verified on physical Apple hardware.",
    source: "RELEASE.md",
  },
  {
    id: "android-signing-touch",
    area: "Android APK exports",
    summary:
      "Exported Android .apk packages use debug signing only and are not ready for production store upload without your own signing key; mobile touch controls are not yet implemented.",
    source: "RELEASE.md",
  },
  {
    id: "physics-tunneling",
    area: "High-speed thin colliders",
    summary:
      "High-speed small physics bodies may tunnel through thin colliders under the fixed-timestep XPBD step.",
    source: "RELEASE.md",
  },
  {
    id: "script-breakpoints",
    area: "Script debugger",
    summary:
      "Rhai and visual script debugging logs runtime output and hot-reloads on save, but does not yet support interactive breakpoints.",
    source: "RELEASE.md",
  },
] as const;

export const RENDERER_TIERS = [
  {
    tier: 0,
    name: "Tier 0 — WebGPU & Integrated Baseline",
    targetHardware: "Browsers (WebGPU/WASM), mobile GPUs, and integrated desktop GPUs",
    gpuRequirements:
      "Standard WebGPU adapter; zero reliance on MULTI_DRAW_INDIRECT or TEXTURE_BINDING_ARRAY",
    geometryPath: "Standard vertex/index draws with Forward+ clustered PBR shading",
    lightingAndGi: "Clustered direct lighting, 2-cascade shadow maps, SH/probe ambient GI",
    postAndExtras: "Temporal anti-aliasing (TAA) and base-color 3D Gaussian Splatting",
  },
  {
    tier: 1,
    name: "Tier 1 — GPU-Driven Visibility Buffer",
    targetHardware: "Mid-range desktop GPUs (also manually selectable on capable integrated GPUs)",
    gpuRequirements: "Indirect drawing (compute cull -> multi_draw_indirect)",
    geometryPath:
      "64-vertex / 124-triangle meshlets, two-pass frustum + Hi-Z occlusion culling, Rg32Uint packed visibility buffer",
    lightingAndGi:
      "Analytical barycentric + dpdx/dpdy deferred material resolve, Screen-Space GI (SSGI), SDF soft shadows",
    postAndExtras: "Cascaded shadow maps, TAA, and 3D Gaussian Splatting",
  },
  {
    tier: 2,
    name: "Tier 2 — Meshlet LOD, ReSTIR GI & Volumetrics",
    targetHardware: "Discrete modern desktop GPUs (selected automatically when supported)",
    gpuRequirements: "Indirect drawing + full desktop compute feature set",
    geometryPath: "Virtualized Meshlet LOD DAGs with visibility buffer shading",
    lightingAndGi:
      "ReSTIR GI (temporal + spatial reservoir resampling) and froxel volumetric fog",
    postAndExtras: "Cascaded shadows, TAA, and hybrid 3D Gaussian Splatting (.ply / .splat)",
  },
] as const;

export interface GameExportTarget {
  id: string;
  label: string;
  outputFormat: string;
  hostRequirements: string;
  statusNote: string;
  hasCaveat: boolean;
}

export const GAME_EXPORT_TARGETS: GameExportTarget[] = [
  {
    id: "windows-x64",
    label: "Windows x64",
    outputFormat: ".zip standalone game archive",
    hostRequirements: "Rust 1.95+ (plus cargo-zigbuild and zig when cross-compiling)",
    statusNote: "Strips aether_ui, aether_dcc, and aether_agent; packs cooked .aetherpak.",
    hasCaveat: false,
  },
  {
    id: "linux-x64",
    label: "Linux x64",
    outputFormat: ".tar.gz (pinned to glibc 2.28+)",
    hostRequirements: "Rust 1.95+, cargo-zigbuild, and zig",
    statusNote: "Cross-compiles without Docker via cargo-zigbuild.",
    hasCaveat: false,
  },
  {
    id: "linux-arm64",
    label: "Linux ARM64",
    outputFormat: ".tar.gz (glibc 2.28+)",
    hostRequirements: "Rust 1.95+, cargo-zigbuild, and zig",
    statusNote: "Standalone aether_runtime binary + .aetherpak bundle.",
    hasCaveat: false,
  },
  {
    id: "web-wasm",
    label: "WebGPU / WASM",
    outputFormat: "Web folder + .zip bundle",
    hostRequirements: "wasm32-unknown-unknown target and wasm-pack",
    statusNote: "Requires HTTPS (or localhost) and a WebGPU-capable browser.",
    hasCaveat: false,
  },
  {
    id: "android-apk",
    label: "Android APK",
    outputFormat: ".apk (arm64-v8a + x86_64, 16 KB page-aligned)",
    hostRequirements: "Android SDK & NDK, Java, Gradle, and cargo-ndk",
    statusNote: "Debug-signed APK only; mobile touch controls are not yet implemented.",
    hasCaveat: true,
  },
  {
    id: "macos-universal",
    label: "macOS Universal",
    outputFormat: ".app bundle (arm64 + x86_64)",
    hostRequirements: "macOS host (or GitHub Actions macOS workflow)",
    statusNote: "Requires macOS runner; not yet verified on physical Apple hardware.",
    hasCaveat: true,
  },
  {
    id: "ios-project",
    label: "iOS Xcode Project",
    outputFormat: "Xcode project + static library",
    hostRequirements: "macOS host + Apple signing certificate",
    statusNote: "Requires Apple signing; not yet verified on physical Apple hardware.",
    hasCaveat: true,
  },
];

export interface VmDeviceProfileSpec {
  id: string;
  name: string;
  runner: string;
  hardware: string;
  resolution: string;
  thresholds: string;
  hostNotes: string;
}

export const VM_DEVICE_PROFILES: VmDeviceProfileSpec[] = [
  {
    id: "linux-low-end-4gb",
    name: "Linux, low end, 4 GB",
    runner: "QEMU (software CPU rendering)",
    hardware: "4 vCPUs · 4096 MiB RAM · llvmpipe software GPU",
    resolution: "1280 × 720",
    thresholds: "≥ 7.0 avg FPS · ≤ 200 ms P99 · ≤ 512 MiB game RAM",
    hostNotes:
      "Run `aether prepare-linux` once; enable hardware virtualization (Windows Hypervisor Platform on Windows).",
  },
  {
    id: "linux-mid-venus-vulkan",
    name: "Linux, mid range, Vulkan",
    runner: "QEMU + VirtIO Venus Vulkan passthrough",
    hardware: "6 vCPUs · 8192 MiB RAM · Host GPU via Venus",
    resolution: "1920 × 1080",
    thresholds: "≥ 55.0 avg FPS · ≤ 25 ms P99 · ≤ 1024 MiB game RAM",
    hostNotes: "Supported on Linux hosts with Vulkan passthrough.",
  },
  {
    id: "android-mid-arm64",
    name: "Android, mid range",
    runner: "Headless Android Emulator (AVD)",
    hardware: "4 vCPUs · 4096 MiB RAM · Host GPU",
    resolution: "2400 × 1080",
    thresholds: "≥ 30.0 avg FPS · ≤ 50 ms P99 · ≤ 1024 MiB game RAM",
    hostNotes: "Installs exported .apk via adb; uses x86_64 system image on PC hosts.",
  },
  {
    id: "web-desktop-webgpu",
    name: "Web, desktop",
    runner: "Chromium via Playwright",
    hardware: "Host CPU (1× speed) · Host WebGPU adapter",
    resolution: "1920 × 1080",
    thresholds: "≥ 55.0 avg FPS · ≤ 25 ms P99 · ≤ 512 MiB game RAM",
    hostNotes: "Serves WASM build locally and captures automated soak telemetry.",
  },
  {
    id: "web-mobile-throttled",
    name: "Web, phone with a slow processor",
    runner: "Chromium via Playwright (4× CPU throttle)",
    hardware: "4× main-thread slowdown · Host WebGPU adapter",
    resolution: "844 × 390",
    thresholds: "≥ 30.0 avg FPS · ≤ 50 ms P99 · ≤ 512 MiB game RAM",
    hostNotes: "Measures main-thread scripting and submission bottlenecks.",
  },
];

export const MCP_TOOL_FAMILIES = [
  {
    family: "Scene & Viewport",
    crateModule: "crates/aether_agent/src/inspect.rs, protocol.rs",
    tools: [
      {
        name: "scene_inspect",
        summary:
          "Returns structured JSON of entity hierarchy, transforms, materials, lights, world bounds, cameras, and undo state.",
      },
      {
        name: "scene_mutate",
        summary:
          "Executes one or more EngineCommands atomically as a single undoable step on the CommandBus.",
      },
      {
        name: "viewport_capture",
        summary:
          "Renders a 16–4096 px PNG from the active viewport, a camera entity, or a temporary [x,y,z] viewpoint without moving the user's camera.",
      },
    ],
  },
  {
    family: "3D Studio (DCC)",
    crateModule: "crates/aether_agent/src/studio.rs",
    tools: [
      {
        name: "dcc_create_primitive",
        summary: "Spawns an editable BMesh primitive entity and reports its dimensions.",
      },
      {
        name: "dcc_edit_mesh",
        summary:
          "Applies ordered topology edits (select, extrude, inset, bevel, loop_cut, subdivide, voxel_remesh, unwrap_uv) atomically.",
      },
      {
        name: "dcc_sculpt_stroke",
        summary:
          "Sweeps a 3D sculpting brush stroke across subdivided mesh geometry as one compressed undo delta.",
      },
      {
        name: "dcc_material_graph",
        summary:
          "Creates, inspects, or rewires a cycle-checked PBR material node DAG and compiles it to WGSL.",
      },
      {
        name: "dcc_export_glb",
        summary:
          "Writes the scene or an entity subtree as binary glTF (.glb) into exports/ without overwriting existing files.",
      },
    ],
  },
  {
    family: "Renderer & 3DGS",
    crateModule: "crates/aether_agent/src/render.rs",
    tools: [
      {
        name: "render_set_config",
        summary:
          "Switches RenderTier (0/1/2), debug view, global illumination, fog density, and TAA.",
      },
      {
        name: "render_get_stats",
        summary:
          "Reads rolling frame time, per-pass GPU timings, draw calls, triangles, drawn/culled meshlets, splats, and tracked VRAM.",
      },
      {
        name: "render_import_3dgs",
        summary:
          "Loads a local .ply or .splat 3D Gaussian Splatting capture into the scene as an entity.",
      },
    ],
  },
  {
    family: "Simulation & Gameplay",
    crateModule: "crates/aether_agent/src/gameplay.rs",
    tools: [
      {
        name: "physics_add_body",
        summary:
          "Configures rigid bodies, soft bodies (cloth/jelly), character controllers, and joints.",
      },
      {
        name: "audio_attach_source",
        summary:
          "Attaches .wav/.ogg spatial audio files or procedural synthesizer presets to entities.",
      },
      {
        name: "script_attach",
        summary:
          "Writes or hot-swaps an entity's Rhai gameplay script while preserving live state variables.",
      },
      {
        name: "pie_control",
        summary:
          "Controls Play, Pause, exact 1/60s frame stepping (step_frames), or Stop, returning script console logs.",
      },
    ],
  },
  {
    family: "Build & VM Testing",
    crateModule: "crates/aether_agent/src/lab.rs",
    tools: [
      {
        name: "build_export",
        summary:
          "Packages the saved scene into a standalone player build for a target platform.",
      },
      {
        name: "vm_list_profiles",
        summary:
          "Lists virtual device profiles, pass thresholds, and host prerequisite readiness.",
      },
      {
        name: "vm_test_run",
        summary:
          "Exports and runs automated soak playtests across VM/browser profiles, returning FPS, P99, memory, regression diffs, and screenshots.",
      },
    ],
  },
] as const;

export const WORKSPACE_CRATES = [
  {
    path: "crates/aether_core",
    role: "Archetype ECS (hecs), hierarchy, serializable EngineCommand bus, undo/redo history, .aether JSON persistence",
  },
  {
    path: "crates/aether_asset",
    role: "Meshes, textures, material graph definitions, and SHA-256 .aetherpak archive packaging",
  },
  {
    path: "crates/aether_dcc",
    role: "SlotMap Half-Edge/BMesh kernel, Euler operators, BVH sculpting, LSCM/ABF++ UVs, PBR node DAG -> WGSL compiler, .glb export",
  },
  {
    path: "crates/aether_render",
    role: "Declarative wgpu 30 RenderGraph, Tier 0/1/2 pipelines, meshlet culling, visibility buffer, SSGI/ReSTIR GI, froxel fog, 3DGS",
  },
  {
    path: "crates/aether_physics",
    role: "Deterministic 60 Hz fixed-timestep XPBD solver for rigid bodies, soft bodies, joints, characters, and convex decomposition",
  },
  {
    path: "crates/aether_audio",
    role: "Lock-free SPSC ring-buffer spatial 3D mixer (cpal + Web Audio), Doppler, reverb, and procedural synth presets",
  },
  {
    path: "crates/aether_script",
    role: "Hot-reloadable Rhai 1.28 scripting runtime and visual logic node graph -> Rhai AST compiler",
  },
  {
    path: "crates/aether_game",
    role: "Shared gameplay execution loop used identically by Play-in-Editor and standalone exported games",
  },
  {
    path: "crates/aether_build",
    role: "Asset cooking (meshlets, hull caches, GPU textures) and 7-target standalone exporter",
  },
  {
    path: "crates/aether_vm",
    role: "QEMU, headless Android AVD, and Playwright WebGPU runners with .aether/benchmarks.json regression checks",
  },
  {
    path: "crates/aether_ui",
    role: "Dockable egui / egui_dock workspace layouts (Manual, Studio, Agent-First), viewport gizmos, and node editors",
  },
  {
    path: "crates/aether_agent",
    role: "17-tool Model Context Protocol (MCP) server over stdio and loopback-only HTTP",
  },
  {
    path: "crates/aether_platform",
    role: "OS-abstracted clock, job objects / process cleanup, memory-mapped I/O, and background tasks",
  },
  {
    path: "apps/aether_editor",
    role: "Interactive desktop binary and Trunk WebGPU browser editor",
  },
  {
    path: "apps/aether_runtime",
    role: "Stripped standalone game player binary without editor, DCC, or MCP server code",
  },
  {
    path: "apps/aether_cli",
    role: "Headless `aether` command-line interface for `build`, `test`, `targets`, `profiles`, and `prepare-linux`",
  },
] as const;

export const FEATURE_GROUPS: FeatureGroup[] = [
  {
    slug: "editor-and-ecs",
    shortTitle: "Editor & ECS Core",
    title: "Command-Bus ECS Foundation & Dockable Editor",
    crateNames: ["aether_core", "aether_ui", "aether_editor"],
    summary:
      "An archetype ECS scene graph paired with a strict command-bus mutation model and a dockable native/WebGPU editor.",
    problemSolved:
      "When UI panels, scripts, and automation tools mutate scene memory directly, undo stacks corrupt and Play-in-Editor diverges from runtime behavior. Aether routes every mutation through serializable EngineCommands.",
    benefit:
      "Manual gizmo edits, Rhai scripts, and MCP tools share one deterministic undo/redo timeline and `.aether` scene format across desktop and WebGPU.",
    capabilities: [
      {
        heading: "Private Scene State + Serializable CommandBus",
        detail:
          "Direct mutation methods on Scene are private to aether_core. Every edit dispatches an EngineCommand (or atomic Batch) with full undo/redo revision tracking.",
      },
      {
        heading: "Three Purpose-Built Dock Layouts",
        detail:
          "Switch live between Manual, Studio (adds the 212 px modeling tool shelf, Shader nodes, and UV editor), and Agent-First layouts built on egui 0.38 and egui_dock.",
      },
      {
        heading: "11 Integrated Workspace Panels",
        detail:
          "Viewport, Outliner, Inspector, Assets, Console, Agent activity, Shader nodes, UV editor, Renderer (tiers + frame timings), Script, and Device & VM Lab.",
      },
      {
        heading: "Native Desktop & Browser WebGPU Parity",
        detail:
          "Compile `aether_editor` natively via Cargo or serve it in a WebGPU browser via Trunk (`wasm32-unknown-unknown`).",
      },
    ],
    architectureNotes: [
      "Built on `hecs` 0.11 archetype storage and `glam` 0.34 linear algebra.",
      "Editor UI (`aether_ui`) reads scene state and queues `UiAction` values rather than mutating entities in widget callbacks.",
      "Unsaved-changes modal guard prevents accidental scene replacement from both UI actions and MCP `LoadScene` calls.",
    ],
    workflowSnippet: {
      title: "Launch desktop or WebGPU editor",
      language: "sh",
      code: `# Native desktop editor (opens optional .aether scene)
cargo run --release -p aether_editor -- examples/coin_hunt.aether

# WebGPU browser editor via Trunk
cd apps/aether_editor && trunk serve --release`,
    },
    specs: [
      { label: "ECS Storage", value: "hecs 0.11 Archetypes" },
      { label: "Scene Format", value: ".aether (JSON document)" },
      { label: "UI Framework", value: "egui 0.38 + egui_dock 0.23" },
      { label: "Coordinate System", value: "Meters, Y-up, -Z camera forward" },
    ],
    docSlug: "editor/overview",
    docTitle: "Editor Workspace & ECS Architecture",
    sourceLinks: [
      { label: "ARCHITECTURE.md", path: "ARCHITECTURE.md" },
      { label: "crates/aether_ui/src/layout.rs", path: "crates/aether_ui/src/layout.rs" },
      { label: "apps/aether_editor/src/options.rs", path: "apps/aether_editor/src/options.rs" },
    ],
  },
  {
    slug: "3d-studio",
    shortTitle: "Built-in 3D Studio",
    title: "Arena-Based BMesh Modeling, Sculpting & WGSL Material Graphs",
    crateNames: ["aether_dcc"],
    summary:
      "Model, sculpt, unwrap UVs, author node-based PBR shaders, and export binary glTF assets without leaving the scene viewport.",
    problemSolved:
      "Prototyping environments or fixing mesh topology normally forces round-trips through external DCC packages and brittle material re-imports.",
    benefit:
      "Block out geometry, bevel/extrude n-gons, paint sculpt strokes, wire procedural WGSL materials, and export `.glb` files in place with non-destructive undo.",
    capabilities: [
      {
        heading: "SlotMap Half-Edge / BMesh Kernel",
        detail:
          "Stores vertices, edges, radial/half-edge loops, and faces in generational arenas (`slotmap::SlotMap`) manipulated through validated atomic Euler operators.",
      },
      {
        heading: "Modal Edit Mode & Keyboard Workflow",
        detail:
          "Supports vertex/edge/face modes (`1`/`2`/`3`), grab/rotate/scale (`G`/`R`/`S` with `X`/`Y`/`Z` axis locks and numeric entry), extrude (`E`), inset (`I`), bevel (`Ctrl+B`), loop cut (`Ctrl+R`), merge (`M`), and normal recalculation (`Shift+N`).",
      },
      {
        heading: "BVH-Accelerated Sculpting",
        detail:
          "Dynamic BVH accelerates brush ray-picking and radius queries with X/Y/Z symmetry, partial dirty GPU vertex uploads, and single-command `O(changed_verts)` stroke undo.",
      },
      {
        heading: "UV Unwrapping, Node PBR Compiler & GLB Export",
        detail:
          "Unwrap UVs (`U`), build cycle-checked PBR material DAGs compiled topologically into WGSL (with magenta fallback shader on error), and export non-overwriting `.glb` files to `exports/`.",
      },
    ],
    architectureNotes: [
      "Zero raw pointers or `Rc<RefCell<...>>` in mesh topology; `validate_topology()` checks invariants across unit tests.",
      "Dirty-flagged tessellator converts convex n-gons via triangle fans and concave n-gons via ear-clipping without per-frame heap allocations.",
      "Procedural node materials are baked/exported as flat values when exporting standard `.glb` files.",
    ],
    workflowSnippet: {
      title: "3D Studio modal shortcut workflow",
      language: "text",
      code: `Tab          Toggle Object Mode / Edit Mode
1 / 2 / 3    Vertex / Edge / Face selection
E / I        Extrude / Inset selection (type exact value or click)
Ctrl+B       Bevel edges (scroll wheel adjusts segments)
Ctrl+R       Loop cut (scroll wheel adjusts cut count)
U            Unwrap UVs (auto-focuses UV editor tab in Studio mode)
Shift+A      Add node in Shader nodes editor -> hot-compiles WGSL`,
    },
    specs: [
      { label: "Topology Storage", value: "slotmap::SlotMap arenas" },
      { label: "Sculpt Undo Cost", value: "O(changed_verts) per stroke" },
      { label: "Material Output", value: "Hot-reloaded WGSL pipeline" },
      { label: "Asset Export", value: "Binary glTF (.glb) in exports/" },
    ],
    docSlug: "editor/3d-studio",
    docTitle: "3D Studio: Modeling, Sculpting & Materials",
    sourceLinks: [
      { label: "DCC_SPEC.md", path: "DCC_SPEC.md" },
      { label: "README.md#3d-studio", path: "README.md" },
      { label: "crates/aether_dcc", path: "crates/aether_dcc" },
    ],
  },
  {
    slug: "gpu-renderer",
    shortTitle: "GPU-Driven Renderer & 3DGS",
    title: "Three-Tier wgpu Render Graph, Meshlets, ReSTIR GI & Gaussian Splats",
    crateNames: ["aether_render"],
    summary:
      "A zero-per-frame-allocation `wgpu` 30 renderer scaling from browser WebGPU up to GPU-culled meshlets, visibility buffers, ReSTIR GI, and 3D Gaussian Splatting.",
    problemSolved:
      "Supporting WebGPU browsers alongside modern desktop GPUs typically forces engines either to lowest-common-denominator forward rendering or desktop-only pipelines.",
    benefit:
      "Auto-selects Tier 0, Tier 1, or Tier 2 from `wgpu::Adapter` capabilities at startup—overridable live in the Renderer panel for side-by-side validation.",
    capabilities: [
      {
        heading: "Hardware-Adapted RenderTier (0 / 1 / 2)",
        detail:
          "Tier 0 runs Forward+ clustered PBR everywhere WebGPU runs; Tier 1 enables compute meshlet culling, `Rg32Uint` visibility buffers, Hi-Z occlusion, and SSGI; Tier 2 adds meshlet LOD DAGs, ReSTIR GI, and froxel volumetric fog.",
      },
      {
        heading: "64-Vertex / 124-Triangle Meshlets & Visibility Buffer",
        detail:
          "Packs bounding spheres and normal cones for single-instruction backface/frustum culling, then reconstructs analytical barycentrics and `dpdx`/`dpdy` screen derivatives in the deferred resolve pass.",
      },
      {
        heading: "Declarative RenderGraph & Compile-Time Naga Checks",
        detail:
          "Pre-allocates ring and indirect draw buffers with zero `Vec` heap allocations inside `render_frame()`. Every WGSL shader in `shaders/` is validated via `naga` during `cargo test`.",
      },
      {
        heading: "3D Gaussian Splatting (.ply & .splat)",
        detail:
          "Import real-world radiance captures via File > Import Gaussian splats or `render_import_3dgs` to render alongside traditional PBR meshes.",
      },
    ],
    architectureNotes: [
      "All WGSL storage/uniform structs enforce `#[repr(C)]`, `bytemuck::Pod + Zeroable`, and explicit 16-byte (`vec4<f32>`) alignment.",
      "GPU timestamp queries require hardware support and are unavailable in browsers; reported VRAM reflects renderer-tracked allocations.",
    ],
    caveats: [
      "Imported 3D Gaussian Splats (.ply / .splat) currently render base color only, are unlit, do not cast shadows, and embed in `.aether` scene files at approximately 45 MB per million splats.",
    ],
    workflowSnippet: {
      title: "Run GPU adapter speed benchmark suite",
      language: "sh",
      code: `# Benchmark available GPU adapters in aether_render
cargo test --release -p aether_render --test speed -- --ignored --nocapture`,
    },
    specs: [
      { label: "Graphics API", value: "wgpu 30 (Vulkan / DX12 / Metal / WebGPU)" },
      { label: "Meshlet Granularity", value: "Max 64 verts · 124 tris" },
      { label: "Frame Loop Heap Allocs", value: "0 Vec allocations in render_frame()" },
      { label: "3DGS Formats", value: ".ply and .splat (~45 MB / 1M splats)" },
    ],
    docSlug: "rendering/tiers-and-capabilities",
    docTitle: "Renderer Tiers, Visibility Buffer & 3DGS",
    sourceLinks: [
      { label: "RENDER_SPEC.md", path: "RENDER_SPEC.md" },
      { label: "RESEARCH_PAPERS.md", path: "RESEARCH_PAPERS.md" },
      { label: "shaders/", path: "shaders" },
    ],
  },
  {
    slug: "physics-audio-scripting",
    shortTitle: "Physics, Audio & Scripting",
    title: "Fixed-Tick XPBD Physics, Lock-Free Spatial Audio & Live Rhai Scripting",
    crateNames: ["aether_physics", "aether_audio", "aether_script", "aether_game"],
    summary:
      "Unified rigid/soft-body XPBD simulation, lock-free 3D audio with procedural synths, and dual Rhai / visual node scripting with Play-in-Editor hot reload.",
    problemSolved:
      "Gameplay iteration stalls when script edits require recompiling Rust crates or restarting Play-in-Editor sessions.",
    benefit:
      "Edit `.rhai` files or visual logic graphs while the scene plays; stopping Play-in-Editor restores scene transforms while keeping every script edit intact.",
    capabilities: [
      {
        heading: "Deterministic 60 Hz XPBD Solver & Convex Decomposition",
        detail:
          "Simulates rigid bodies, cloth/jelly soft bodies, kinematic character controllers, and joints (Fixed, Revolute, Ball, Distance, Spring) with 4–8 substeps and automatic convex hull decomposition for moving concave meshes.",
      },
      {
        heading: "Lock-Free Real-Time 3D Audio & Procedural Synth",
        detail:
          "Communicates over a lock-free SPSC ring buffer (`rtrb`) to `cpal` (desktop) or Web Audio (`wasm32`), delivering `.wav`/`.ogg` playback, synthesized foley presets, distance attenuation, stereo panning, Doppler shift, and reverb.",
      },
      {
        heading: "Hot-Reloadable Rhai & Visual Logic Graphs",
        detail:
          "Author scripts with `on_start()`, `on_fixed_update(dt)`, `on_collision_enter(hit)`, and `on_key_pressed(key)`, or wire visual DAG nodes that compile directly to Rhai ASTs.",
      },
      {
        heading: "Play-in-Editor & Viewport Debug Overlays",
        detail:
          "Play, Pause, Step (exact 1/60s ticks), and Stop from the top bar; inspect awake/asleep/static/sensor colliders, contacts, raycasts, and audio ranges in the View menu.",
      },
    ],
    architectureNotes: [
      "Zero per-tick heap allocations in physics broadphase spatial hashes and XPBD constraint buffers; render transforms interpolate smoothly between `prev_pose` and `curr_pose`.",
      "Audio callback thread never allocates memory, locks a `Mutex`, or performs file I/O.",
      "Desktop scenes mirror entity scripts into a sibling `scripts/` folder watched via `notify` for live hot-reload.",
    ],
    caveats: [
      "High-speed small physics bodies may tunnel through thin colliders in v0.1.0.",
      "Script debugging does not yet support interactive breakpoints.",
    ],
    workflowSnippet: {
      title: "Real gameplay script from examples/scripts/Player.rhai",
      language: "rust",
      code: `let speed = 5.0;
let jump = 5.5;

fn on_fixed_update(dt) {
    let go = vec3(input.axis("horizontal"), 0, -input.axis("vertical"));
    let velocity = go.normalize() * this.speed;
    if input.is_key_down("space") && entity.is_grounded() {
        velocity.y = this.jump;
        audio.play_synth("jump", entity.get_position());
    }
    entity.walk(velocity);
}`,
    },
    specs: [
      { label: "Physics Step", value: "dt = 1/60 s (4–8 XPBD substeps)" },
      { label: "Audio Transport", value: "rtrb lock-free SPSC -> cpal / Web Audio" },
      { label: "Scripting", value: "Rhai 1.28 + Visual DAG -> Rhai AST" },
      { label: "Bundled Sample", value: "examples/coin_hunt.aether" },
    ],
    docSlug: "gameplay/physics-audio-scripting",
    docTitle: "Physics, Spatial Audio & Rhai Scripting",
    sourceLinks: [
      { label: "SIMULATION_SPEC.md", path: "SIMULATION_SPEC.md" },
      { label: "examples/scripts/Player.rhai", path: "examples/scripts/Player.rhai" },
      { label: "crates/aether_script", path: "crates/aether_script" },
    ],
  },
  {
    slug: "export-pipeline",
    shortTitle: "Cross-Platform Export",
    title: "Thin Standalone Runtime, .aetherpak Asset Cooking & 7-Target Exporter",
    crateNames: ["aether_build", "aether_asset", "aether_runtime", "aether_cli"],
    summary:
      "Cook scenes into memory-mappable `.aetherpak` archives and compile stripped standalone player builds from the editor or headless `aether` CLI.",
    problemSolved:
      "Shipping editor UI, modeling tools, or local automation servers inside player builds bloats binary size and widens attack surface.",
    benefit:
      "Exported games link `apps/aether_runtime`—completely stripping `aether_ui`, `aether_dcc`, and `aether_agent`—with Docker-free cross-compilation paths.",
    capabilities: [
      {
        heading: "Incremental SHA-256 .aetherpak Asset Cooker",
        detail:
          "Bakes BMesh and `.glb` geometry into binary meshlet + convex-hull caches, prepares GPU textures, pre-validates WGSL shaders, and packs `.rhai` scripts + scene manifest into `.aetherpak`.",
      },
      {
        heading: "Desktop & WebGPU Export Targets",
        detail:
          "Builds `windows-x64` (.zip), `linux-x64` and `linux-arm64` (.tar.gz pinned to glibc 2.28+ via `cargo-zigbuild`), and `web-wasm` (folder + .zip via `wasm-pack`).",
      },
      {
        heading: "Mobile & Apple Export Pipelines",
        detail:
          "Generates `android-apk` (16 KB page-size aligned `arm64-v8a` + `x86_64`), `macos-universal` (.app), and `ios-project` (Xcode project).",
      },
      {
        heading: "Toolchain Readiness Diagnostics (`aether targets`)",
        detail:
          "Inspects host compilers (`zig`, `cargo-zigbuild`, `wasm-pack`, `cargo-ndk`, Android SDK/NDK, Xcode) and prints actionable setup instructions for any missing tool.",
      },
    ],
    architectureNotes: [
      "Exports write to an `export/` directory beside the `.aether` scene while caching intermediate cooked artifacts in `.aether/`.",
      "Set `AETHER_SOURCE` if running exports when the engine source workspace has moved.",
    ],
    caveats: [
      "macOS Universal and iOS export pipelines require a macOS runner and have not yet been verified on physical Apple hardware.",
      "Exported Android `.apk` files use debug signing only, and mobile touch input controls are not yet implemented.",
      "WebGPU builds must be served over HTTPS (or localhost) in a WebGPU-capable browser.",
    ],
    workflowSnippet: {
      title: "Check toolchain readiness and export a release build",
      language: "sh",
      code: `# List all 7 export targets and missing host toolchains
cargo run --release --bin aether -- targets

# Export a standalone Windows x64 release archive
cargo run --release --bin aether -- build --target windows-x64 --release examples/coin_hunt.aether`,
    },
    specs: [
      { label: "Export Targets", value: "7 platforms (Desktop, WebGPU, Mobile)" },
      { label: "Asset Archive", value: ".aetherpak (memory-mapped, SHA-256 cached)" },
      { label: "Linux ABI Floor", value: "glibc 2.28+ via cargo-zigbuild" },
      { label: "Android Page Alignment", value: "16 KB (-z,max-page-size=16384)" },
    ],
    docSlug: "build/exporting-games",
    docTitle: "Exporting Games & Target Requirements",
    sourceLinks: [
      { label: "DEPLOY_AND_VM_SPEC.md", path: "DEPLOY_AND_VM_SPEC.md" },
      { label: "apps/aether_cli/src/lib.rs", path: "apps/aether_cli/src/lib.rs" },
      { label: "crates/aether_build", path: "crates/aether_build" },
    ],
  },
  {
    slug: "device-vm-lab",
    shortTitle: "Device & VM Lab",
    title: "Automated Virtual Device Soak Testing & Frame-Time Regression Tracking",
    crateNames: ["aether_vm", "aether_cli"],
    summary:
      "Compile a scene, boot it unattended across QEMU VMs, headless Android Emulators, and Playwright WebGPU browsers, and enforce frame-time and memory budgets.",
    problemSolved:
      "Performance regressions and low-end driver failures usually surface only after manual QA on scarce test hardware.",
    benefit:
      "Run `aether test` locally, in the editor's Device & VM Lab tab, or via MCP `vm_test_run` to capture average FPS, 1% lows, P99 frame times, RAM/VRAM peaks, crash logs, and screenshots.",
    capabilities: [
      {
        heading: "Five Calibrated Virtual Device Profiles",
        detail:
          "Covers `linux-low-end-4gb` (QEMU software rendering), `linux-mid-venus-vulkan` (QEMU Vulkan passthrough), `android-mid-arm64` (Android AVD), `web-desktop-webgpu`, and `web-mobile-throttled` (4× CPU slowdown).",
      },
      {
        heading: "Standardized JSON-Line Telemetry Stream",
        detail:
          "Builds compiled with `--telemetry` report live ticks, FPS, `frame_ms_p99`, CPU/GPU frame work, peak RAM/VRAM, draw calls, and panic traces.",
      },
      {
        heading: "Zero-Hang Timeouts & Process Cleanup",
        detail:
          "Every runner enforces hard wall-clock timeouts, streams `stdout`/`stderr`, and terminates child VM/emulator trees cleanly on `Drop` or Ctrl+C.",
      },
      {
        heading: "Automated 10% Regression Detection",
        detail:
          "Persists results in `.aether/benchmarks.json` and flags runs whose frame times regress more than 10% slower than the median of the last five passing runs.",
      },
    ],
    architectureNotes: [
      "`aether prepare-linux` downloads Debian and prepares the virtual disk image used by QEMU Linux profiles.",
      "Pass `--screenshots <FOLDER>` to save post-run PNG captures named `<profile>.png`.",
    ],
    workflowSnippet: {
      title: "Run automated WebGPU and QEMU soak tests",
      language: "sh",
      code: `# Inspect virtual device profiles and host readiness
cargo run --release --bin aether -- profiles

# Run a 20-second automated playtest and save device screenshots
cargo run --release --bin aether -- test \\
  --profile web-desktop-webgpu \\
  --profile web-mobile-throttled \\
  --seconds 20 \\
  --screenshots ./lab-captures \\
  examples/coin_hunt.aether`,
    },
    specs: [
      { label: "Device Backends", value: "QEMU · Android AVD · Playwright Chromium" },
      { label: "Built-in Profiles", value: "5 hardware & throttling profiles" },
      { label: "Regression History", value: ".aether/benchmarks.json (>10% median alert)" },
      { label: "Duration Range", value: "1–600 seconds (default 20 s)" },
    ],
    docSlug: "testing/device-vm-lab",
    docTitle: "Device & VM Lab Testing Guide",
    sourceLinks: [
      { label: "DEPLOY_AND_VM_SPEC.md", path: "DEPLOY_AND_VM_SPEC.md" },
      { label: "crates/aether_vm/src/profile.rs", path: "crates/aether_vm/src/profile.rs" },
      { label: "apps/aether_cli/src/lib.rs", path: "apps/aether_cli/src/lib.rs" },
    ],
  },
  {
    slug: "agent-workflows",
    shortTitle: "Local MCP Automation",
    title: "Opt-In Native Model Context Protocol Server for Local Tooling",
    crateNames: ["aether_agent", "aether_editor"],
    summary:
      "An embedded JSON-RPC 2.0 MCP server (`rmcp` 3.17) exposing 17 structured tools over stdio or loopback-only HTTP—with every mutation undoable on the editor's CommandBus.",
    problemSolved:
      "External coding agents normally edit raw scene files blind, risking schema corruption, losing undo history, and having no way to inspect rendered lighting or test frame rates.",
    benefit:
      "Connect a local MCP client via `--mcp-stdio` or `--mcp-http` to inspect entities, model BMesh geometry, capture viewports, step Play-in-Editor frames, and run VM soak tests safely.",
    capabilities: [
      {
        heading: "17 Structured Tools Across All Engine Subsystems",
        detail:
          "Covers scene inspect/mutate, non-intrusive PNG viewport capture, BMesh modeling/sculpting/PBR node graphs/GLB export, renderer tier & stats, 3DGS import, physics/audio/Rhai scripts, frame-accurate Play-in-Editor stepping, game export, and VM testing.",
      },
      {
        heading: "Shared Undo Stack & Unsaved-Work Protection",
        detail:
          "Multi-command `scene_mutate` and `dcc_edit_mesh` batches execute atomically: if any step fails, nothing changes. Agents are refused from loading a new scene while unsaved user edits exist.",
      },
      {
        heading: "Strict Local-Only Security Boundary",
        detail:
          "No cloud AI service or telemetry is built into Aether. HTTP MCP is disabled by default; when `--mcp-http` is passed, it binds strictly to `127.0.0.1` and rejects browser requests carrying an `Origin` header (`403 Forbidden`).",
      },
      {
        heading: "Live Agent Activity Dock Panel",
        detail:
          "Switch to the editor's Agent-First layout to monitor every incoming tool call, command label, and failure note in the `Agent activity` panel.",
      },
    ],
    architectureNotes: [
      "Runs exclusively in native desktop builds (`apps/aether_editor`); omitted from WebGPU browser builds because browsers cannot host inbound sockets or stdio pipes.",
      "Exported player games (`apps/aether_runtime`) strip `aether_agent` completely.",
    ],
    workflowSnippet: {
      title: "Register stdio MCP or enable loopback HTTP transport",
      language: "sh",
      code: `# Stdio transport (for MCP clients launching the editor directly)
aether_editor --mcp-stdio

# Loopback-only HTTP transport at http://127.0.0.1:7878/mcp
cargo run --release -p aether_editor -- --mcp-http`,
    },
    specs: [
      { label: "Protocol", value: "MCP (JSON-RPC 2.0 via rmcp 3.17)" },
      { label: "Exposed Tools", value: "17 typed tools across 5 subsystems" },
      { label: "HTTP Binding", value: "Opt-in 127.0.0.1:7878/mcp (Origin rejected)" },
      { label: "Runtime Footprint", value: "0 bytes in exported games (stripped)" },
    ],
    docSlug: "automation/native-mcp",
    docTitle: "Native MCP Server & Security Boundaries",
    sourceLinks: [
      { label: "AGENT_FIRST_SPEC.md", path: "AGENT_FIRST_SPEC.md" },
      { label: "SECURITY.md", path: "SECURITY.md" },
      { label: "crates/aether_agent/src/server.rs", path: "crates/aether_agent/src/server.rs" },
    ],
  },
];

export function getFeatureBySlug(slug: string): FeatureGroup | undefined {
  return FEATURE_GROUPS.find((f) => f.slug === slug);
}
