import type { SourceLink } from "./engine-facts";

export type DocBlock =
  | {
      type: "paragraph";
      text: string;
    }
  | {
      type: "list";
      items: { term?: string; text: string }[];
    }
  | {
      type: "code";
      title?: string;
      language: "sh" | "rust" | "json" | "toml" | "text";
      code: string;
    }
  | {
      type: "table";
      caption?: string;
      headers: string[];
      rows: string[][];
    }
  | {
      type: "callout";
      tone: "info" | "warning";
      title: string;
      text: string;
    };

export interface DocSection {
  id: string;
  heading: string;
  blocks: DocBlock[];
}

export interface DocPage {
  slug: string[];
  slugPath: string;
  category: string;
  title: string;
  summary: string;
  readingMinutes: number;
  sourceLinks: SourceLink[];
  sections: DocSection[];
}

export interface DocCategoryGroup {
  category: string;
  pages: DocPage[];
}

export const DOC_PAGES: DocPage[] = [
  {
    slug: ["getting-started", "requirements"],
    slugPath: "getting-started/requirements",
    category: "Getting Started",
    title: "System & Toolchain Requirements",
    summary:
      "Verified Rust toolchain, OS graphics/audio headers, WebGPU browser prerequisites, and optional cross-export dependencies.",
    readingMinutes: 4,
    sourceLinks: [
      { label: "README.md#prerequisites", path: "README.md" },
      { label: "Cargo.toml", path: "Cargo.toml" },
      { label: ".github/workflows/aether-ci.yml", path: ".github/workflows/aether-ci.yml" },
    ],
    sections: [
      {
        id: "core-rust-toolchain",
        heading: "Core Rust Toolchain",
        blocks: [
          {
            type: "paragraph",
            text: "Aether Engine uses Cargo workspace resolver 3 and Rust Edition 2024. Building the native desktop editor, standalone runtime, or CLI from source requires Rust 1.95 or newer.",
          },
          {
            type: "code",
            title: "Verify your installed Rust version",
            language: "sh",
            code: `rustc --version
cargo --version
# Update via rustup if below 1.95:
rustup update stable`,
          },
          {
            type: "table",
            headers: ["Component", "Requirement", "Notes"],
            rows: [
              ["Rust compiler", "1.95+ (Edition 2024)", "Defined in root Cargo.toml (`rust-version = \"1.95\"`)"],
              ["Graphics backend", "wgpu 30 compatible GPU", "Vulkan, DirectX 12, Metal, or WebGPU adapter"],
              ["Workspace resolver", "Cargo resolver v3", "Included with Rust 1.95+ Cargo"],
            ],
          },
        ],
      },
      {
        id: "os-native-dependencies",
        heading: "Host OS Dependencies",
        blocks: [
          {
            type: "list",
            items: [
              {
                term: "Windows x64",
                text: "Rust with the `x86_64-pc-windows-msvc` toolchain (Visual Studio C++ Build Tools) and a DirectX 12 or Vulkan GPU driver.",
              },
              {
                term: "Linux (Debian / Ubuntu)",
                text: "Install ALSA, udev, X11/Wayland, xkbcommon, and Vulkan development headers before compiling.",
              },
              {
                term: "macOS",
                text: "Xcode Command Line Tools (`xcode-select --install`) for Metal/Cocoa frameworks.",
              },
            ],
          },
          {
            type: "code",
            title: "Ubuntu / Debian system packages (verified in aether-ci.yml)",
            language: "sh",
            code: `sudo apt-get update
sudo apt-get install -y --no-install-recommends \\
  libasound2-dev libudev-dev pkg-config libxkbcommon-dev \\
  libwayland-dev libx11-dev libvulkan-dev`,
          },
        ],
      },
      {
        id: "optional-web-and-export-tools",
        heading: "Optional WebGPU, Export & VM Toolchains",
        blocks: [
          {
            type: "paragraph",
            text: "You only need additional tools when serving the editor in a browser, cross-compiling game exports, or running virtual device soak tests. Run `aether targets` or `aether profiles` at any time to inspect what is ready on your machine.",
          },
          {
            type: "table",
            headers: ["Workflow", "Required Tools", "Install / Notes"],
            rows: [
              [
                "Browser WebGPU Editor",
                "`wasm32-unknown-unknown` + `trunk`",
                "`rustup target add wasm32-unknown-unknown && cargo install trunk`",
              ],
              [
                "WebGPU Game Export (`web-wasm`)",
                "`wasm-pack`",
                "Used by `aether build --target web-wasm`",
              ],
              [
                "Linux / Cross Desktop Export",
                "`cargo-zigbuild` + `zig`",
                "Pins Linux builds to glibc 2.28+ without Docker",
              ],
              [
                "Android Export (`android-apk`)",
                "Android SDK & NDK, Java, Gradle, `cargo-ndk`",
                "Builds 16 KB page-size aligned `arm64-v8a` and `x86_64` libraries",
              ],
              [
                "Apple Exports (`macos-universal`, `ios-project`)",
                "macOS host + Xcode (+ Apple signing cert for iOS)",
                "Not yet verified on physical Apple hardware in v0.1.0",
              ],
              [
                "Device & VM Lab (`aether test`)",
                "QEMU, Android Emulator (AVD), or Playwright Chromium",
                "Windows QEMU requires Windows Hypervisor Platform enabled",
              ],
            ],
          },
        ],
      },
    ],
  },
  {
    slug: ["getting-started", "install-and-run"],
    slugPath: "getting-started/install-and-run",
    category: "Getting Started",
    title: "Install & Run Aether",
    summary:
      "Clone the repository, run the native desktop editor in release mode, serve the WebGPU browser build, or check workspace health.",
    readingMinutes: 4,
    sourceLinks: [
      { label: "README.md#quick-start", path: "README.md" },
      { label: "apps/aether_editor/src/options.rs", path: "apps/aether_editor/src/options.rs" },
    ],
    sections: [
      {
        id: "clone-and-run-native",
        heading: "Clone & Launch the Native Desktop Editor",
        blocks: [
          {
            type: "paragraph",
            text: "Clone the official GitHub repository and build `aether_editor` with `--release`. Release builds enable thin LTO and optimizations essential for real-time meshlet culling, sculpting, and 60 Hz XPBD physics.",
          },
          {
            type: "code",
            title: "Clone and launch Aether Editor",
            language: "sh",
            code: `git clone https://github.com/colddsam/Aether.git
cd Aether

# Launch the native desktop editor
cargo run --release -p aether_editor`,
          },
          {
            type: "callout",
            tone: "info",
            title: "Prebuilt Release Packages vs. Source Build",
            text: "Check the Download page to see whether prebuilt desktop archives are attached to the latest GitHub release tag. When binary archives are not attached to a tag, building with `cargo run --release -p aether_editor` is the canonical path.",
          },
        ],
      },
      {
        id: "editor-launch-flags",
        heading: "Editor Startup Flags",
        blocks: [
          {
            type: "paragraph",
            text: "`aether_editor` accepts an optional `.aether` scene path and optional Model Context Protocol (MCP) flags on native desktop.",
          },
          {
            type: "code",
            title: "apps/aether_editor CLI options",
            language: "sh",
            code: `# Open a specific scene directly
cargo run --release -p aether_editor -- examples/coin_hunt.aether

# Enable loopback-only MCP HTTP server at http://127.0.0.1:7878/mcp
cargo run --release -p aether_editor -- --mcp-http

# Custom loopback port
cargo run --release -p aether_editor -- --mcp-http=9000

# Stdio MCP mode (launched directly by an MCP client)
aether_editor --mcp-stdio`,
          },
        ],
      },
      {
        id: "run-webgpu-editor",
        heading: "Run the Browser Editor via WebGPU",
        blocks: [
          {
            type: "paragraph",
            text: "The editor compiles to `wasm32-unknown-unknown` and runs inside WebGPU-capable browsers using Trunk. Note that the browser build omits the native MCP server, filesystem hot-reload watcher, and subprocess export/VM runners.",
          },
          {
            type: "code",
            title: "Serve the WebGPU editor locally",
            language: "sh",
            code: `rustup target add wasm32-unknown-unknown
cargo install trunk

cd apps/aether_editor
trunk serve --release`,
          },
        ],
      },
      {
        id: "verify-workspace",
        heading: "Workspace Verification Suite",
        blocks: [
          {
            type: "paragraph",
            text: "Contributors and CI run formatting, workspace checks, unit tests (including `naga` WGSL compile-time shader validation), and both native and `wasm32` Clippy lints.",
          },
          {
            type: "code",
            title: "Full workspace checks",
            language: "sh",
            code: `cargo fmt --all -- --check
cargo check --workspace
cargo test --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo clippy --workspace --target wasm32-unknown-unknown -- -D warnings`,
          },
        ],
      },
    ],
  },
  {
    slug: ["getting-started", "first-scene"],
    slugPath: "getting-started/first-scene",
    category: "Getting Started",
    title: "Your First Scene: Coin Hunt",
    summary:
      "Open the bundled `examples/coin_hunt.aether` project, test Play-in-Editor controls, inspect collider overlays, and hot-reload a Rhai script.",
    readingMinutes: 5,
    sourceLinks: [
      { label: "examples/coin_hunt.aether", path: "examples/coin_hunt.aether" },
      { label: "examples/scripts/Player.rhai", path: "examples/scripts/Player.rhai" },
      { label: "examples/scripts/Camera.rhai", path: "examples/scripts/Camera.rhai" },
    ],
    sections: [
      {
        id: "open-coin-hunt",
        heading: "1. Open examples/coin_hunt.aether",
        blocks: [
          {
            type: "paragraph",
            text: "The repository includes a playable physics, spatial audio, and Rhai scripting showcase at `examples/coin_hunt.aether`, backed by three entity scripts in `examples/scripts/` (`Player.rhai`, `Camera.rhai`, and `Coin.rhai`).",
          },
          {
            type: "code",
            title: "Open Coin Hunt in Aether Editor",
            language: "sh",
            code: `cargo run --release -p aether_editor -- examples/coin_hunt.aether`,
          },
          {
            type: "list",
            items: [
              {
                term: "Switch to camera view",
                text: "In the top menu bar, choose `View > Look through the camera` so the viewport adopts the scene's active gameplay camera.",
              },
              {
                term: "Start Play-in-Editor",
                text: "Click `Play` in the top bar. Move with `WASD` (or arrow keys), press `Space` to jump, press `E` to drop physics crates, and press `Esc` to release pointer/keyboard focus.",
              },
              {
                term: "Pause, Step, and Stop",
                text: "Use `Pause` and `Step` to advance simulation deterministically in 1/60s increments. Clicking `Stop` restores every entity's pre-play transform while preserving any script edits you made during play.",
              },
            ],
          },
        ],
      },
      {
        id: "inspect-and-hot-reload",
        heading: "2. Live Hot-Reload a Rhai Script",
        blocks: [
          {
            type: "paragraph",
            text: "Saved desktop scenes mirror entity scripts into a sibling `scripts/` folder. Edit `examples/scripts/Coin.rhai` or `examples/scripts/Player.rhai` in the editor's `Script` tab—or in an external editor—and save while the scene is playing.",
          },
          {
            type: "code",
            title: "examples/scripts/Coin.rhai",
            language: "rust",
            code: `let angle = 0.0;

fn on_fixed_update(dt) {
    this.angle = (this.angle + 120.0 * dt) % 360.0;
    entity.set_rotation(vec3(90, this.angle, 0));
}`,
          },
          {
            type: "paragraph",
            text: "Changing `120.0` to `300.0` immediately accelerates coin spin without resetting collected coin state (`this.score` on the Player entity stays intact).",
          },
        ],
      },
      {
        id: "toggle-debug-overlays",
        heading: "3. Inspect Physics & Audio Debug Lines",
        blocks: [
          {
            type: "paragraph",
            text: "Open the `View` menu to toggle viewport diagnostic overlays. Colliders are color-coded by simulation state: green for awake dynamic bodies, grey for sleeping bodies, blue for static geometry, and yellow for trigger sensors—alongside contact points, raycasts, and 3D audio attenuation spheres.",
          },
        ],
      },
    ],
  },
  {
    slug: ["editor", "overview"],
    slugPath: "editor/overview",
    category: "Editor & 3D Studio",
    title: "Editor Workspace & ECS Architecture",
    summary:
      "How `aether_core` enforces CommandBus mutations, how `.aether` scenes persist state, and how `aether_ui` organizes its three dockable workspace modes.",
    readingMinutes: 5,
    sourceLinks: [
      { label: "ARCHITECTURE.md", path: "ARCHITECTURE.md" },
      { label: "crates/aether_ui/src/layout.rs", path: "crates/aether_ui/src/layout.rs" },
      { label: "crates/aether_ui/src/lib.rs", path: "crates/aether_ui/src/lib.rs" },
    ],
    sections: [
      {
        id: "command-bus-architecture",
        heading: "Command-Bus Invariant",
        blocks: [
          {
            type: "paragraph",
            text: "In Aether, `aether_ui` never mutates entities directly. All scene mutation methods on `Scene` are private to `crates/aether_core`. Widget interactions emit `UiAction` values, which translate into serializable `EngineCommand` records dispatched on `aether_core::CommandBus`.",
          },
          {
            type: "list",
            items: [
              {
                term: "Unified Undo / Redo",
                text: "Gizmo transforms, BMesh modeling operations, compressed sculpt stroke deltas, and multi-command MCP batches (`EngineCommand::Batch`) push onto one linear undo/redo history.",
              },
              {
                term: "Tagged Command Sources",
                text: "Every dispatch records its `CommandSource` (such as `Editor` or `Agent`), allowing the `Agent activity` panel to audit external tool calls alongside manual edits.",
              },
              {
                term: "Scene Persistence (.aether)",
                text: "Scenes serialize cleanly to JSON-structured `.aether` documents (`SceneDocument`) in metric units (meters, Y-up, local `-Z` forward for cameras and directional lights, linear RGB colors).",
              },
            ],
          },
        ],
      },
      {
        id: "workspace-modes-and-panels",
        heading: "Workspace Layouts & Dock Panels",
        blocks: [
          {
            type: "paragraph",
            text: "`EditorUi` maintains three independent `egui_dock::DockState` arrangements so switching tasks rearranges panels immediately without losing custom tab splits:",
          },
          {
            type: "table",
            headers: ["EditorMode", "Layout Focus", "Default Visible Regions"],
            rows: [
              [
                "`Manual`",
                "Scene assembly & Play-in-Editor",
                "Left: Outliner · Center: Viewport · Right: Inspector, Renderer · Bottom: Assets, Console, Script, Agent activity, Device & VM Lab",
              ],
              [
                "`Studio`",
                "BMesh modeling, sculpting, UVs & shaders",
                "Left fixed 212 px Tool Shelf · Center: Viewport · Right: Inspector, Renderer + Outliner · Bottom: Shader nodes, UV editor, Script, Console",
              ],
              [
                "`AgentFirst`",
                "Monitoring live MCP tool workflows",
                "Center: Viewport · Right top: Agent activity · Right bottom: Outliner, Inspector, Renderer · Bottom: Console, Assets, Script, Device & VM Lab",
              ],
            ],
          },
        ],
      },
    ],
  },
  {
    slug: ["editor", "3d-studio"],
    slugPath: "editor/3d-studio",
    category: "Editor & 3D Studio",
    title: "3D Studio: Modeling, Sculpting & Materials",
    summary:
      "Complete reference for `aether_dcc`: arena-based Half-Edge/BMesh editing, keyboard shortcuts, BVH sculpting, UV unwrapping, PBR node shaders, and `.glb` export.",
    readingMinutes: 6,
    sourceLinks: [
      { label: "DCC_SPEC.md", path: "DCC_SPEC.md" },
      { label: "README.md#3d-studio", path: "README.md" },
      { label: "crates/aether_dcc", path: "crates/aether_dcc" },
    ],
    sections: [
      {
        id: "arena-bmesh-kernel",
        heading: "Arena-Based BMesh Topology",
        blocks: [
          {
            type: "paragraph",
            text: "`aether_dcc` stores mesh topology (`Vertex`, `Edge`, half-edge/radial `Loop`, and `Face`) inside `slotmap::SlotMap` generational arenas with strongly typed keys (`VertId`, `EdgeId`, `LoopId`, `FaceId`)—avoiding raw pointers and reference cycles. Atomic Euler operators keep manifold/non-manifold edits valid, and a dirty-flagged tessellator triangulates convex n-gons (fan) and concave n-gons (ear-clipping) into GPU buffers without per-frame heap allocations.",
          },
        ],
      },
      {
        id: "shortcuts-and-modal-tools",
        heading: "Keyboard Shortcuts & Modal Controls",
        blocks: [
          {
            type: "paragraph",
            text: "Every shortcut in 3D Studio also has an explicit button in the 212 px left tool shelf. While a modal operation follows the pointer, left-click confirms, right-click or `Esc` cancels, `X` / `Y` / `Z` constrains to an axis, and typing numbers enters exact metric values.",
          },
          {
            type: "table",
            headers: ["Shortcut", "Operation"],
            rows: [
              ["`Tab`", "Toggle Object Mode / Edit Mode"],
              ["`1`, `2`, `3`", "Select vertices, edges, or faces"],
              ["`G`, `R`, `S`", "Grab (translate), rotate, or scale selection"],
              ["`E`, `I`", "Extrude or inset faces (leaves newly created faces selected)"],
              ["`Ctrl+B`, `Ctrl+R`", "Bevel or loop cut (scroll wheel adjusts segments / cuts)"],
              ["`A`, `Alt+A`, `Ctrl+I`, `Ctrl +/-`", "Select all, select none, invert, grow, or shrink selection"],
              ["`Drag`, `Shift`, `Ctrl`", "Box select, add to selection, or remove from selection"],
              ["`Alt+Click`, `Alt+Z`", "Select edge loop, toggle X-ray shading"],
              ["`X`, `M`, `Shift+N`, `U`", "Delete elements, merge by distance, recalculate normals, UV unwrap"],
              ["`[` and `]`, `Ctrl`, `Shift`", "Sculpt mode: adjust brush radius, invert stroke, smooth stroke"],
              ["`Right-click` or `Shift+A`", "Add node in the Shader nodes editor"],
            ],
          },
        ],
      },
      {
        id: "sculpting-materials-glb",
        heading: "Sculpting, WGSL Node Shaders & GLB Export",
        blocks: [
          {
            type: "list",
            items: [
              {
                term: "Compressed Sculpt Undo",
                text: "Sculpting accelerates brush picking with a dynamic BVH, uploads only dirty vertex ranges to `wgpu` buffers during `StrokeSample`, and commits a single `O(changed_verts)` delta command on pointer release.",
              },
              {
                term: "PBR Material DAG -> WGSL",
                text: "The `Shader nodes` tab edits a typed DAG (`Float`, `Vec2`, `Vec3`, `Vec4`) with cycle rejection. Graph edits topologically compile to a deterministic WGSL fragment shader and hot-reload the render pipeline, falling back to a diagnostic magenta shader if validation fails.",
              },
              {
                term: "Safe Binary glTF Export (.glb)",
                text: "Exporting writes binary `.glb` files into an `exports/` directory next to the saved scene and never overwrites an existing file. Procedural node values are baked/exported as flat PBR values for glTF compatibility.",
              },
            ],
          },
        ],
      },
    ],
  },
  {
    slug: ["rendering", "tiers-and-capabilities"],
    slugPath: "rendering/tiers-and-capabilities",
    category: "Rendering",
    title: "Renderer Tiers, Visibility Buffer & 3DGS",
    summary:
      "How `aether_render` adapts across Tier 0, Tier 1, and Tier 2 GPUs, validates WGSL with Naga, and renders 3D Gaussian Splatting captures.",
    readingMinutes: 6,
    sourceLinks: [
      { label: "RENDER_SPEC.md", path: "RENDER_SPEC.md" },
      { label: "README.md#rendering", path: "README.md" },
      { label: "shaders/", path: "shaders" },
    ],
    sections: [
      {
        id: "hardware-render-tiers",
        heading: "Hardware Tier Auto-Detection (Tier 0 / 1 / 2)",
        blocks: [
          {
            type: "paragraph",
            text: "At `wgpu::Device` startup, `aether_render` inspects `adapter.features()` and `adapter.limits()` to choose the highest supported `RenderTier`. You can switch tiers manually in the `Renderer` panel beside the Inspector or through MCP `render_set_config`.",
          },
          {
            type: "table",
            headers: ["Tier", "Adapter Baseline", "Pipeline & Lighting Capabilities"],
            rows: [
              [
                "Tier 0",
                "WebGPU (default in browsers & integrated GPUs)",
                "Forward+ clustered PBR, standard vertex/index draws, 2-cascade shadow maps, SH/probe GI, TAA. Zero reliance on `MULTI_DRAW_INDIRECT`.",
              ],
              [
                "Tier 1",
                "Indirect drawing (selectable on capable integrated GPUs)",
                "Compute meshlet culling -> `multi_draw_indirect`, Hi-Z 2-pass occlusion, `Rg32Uint` visibility buffer (`instance_id | meshlet_id | tri_id`), Screen-Space GI (SSGI), SDF soft shadows.",
              ],
              [
                "Tier 2",
                "Indirect drawing (default on discrete desktop GPUs)",
                "Virtualized meshlet LOD DAGs, ReSTIR GI (temporal + spatial reservoir resampling), froxel volumetric fog, cascaded shadows, TAA.",
              ],
            ],
          },
        ],
      },
      {
        id: "render-graph-and-alignment",
        heading: "Zero-Allocation RenderGraph & WGSL Invariants",
        blocks: [
          {
            type: "list",
            items: [
              {
                term: "Zero Heap Allocations in render_frame()",
                text: "All per-frame uniform/storage ring buffers and indirect argument buffers are pre-allocated at initialization or viewport resize, with transient texture aliasing managed by the declarative `RenderGraph`.",
              },
              {
                term: "Meshlet & Alignment Rules",
                text: "Meshlets cap at 64 vertices and 124 triangles to fit WGSL workgroup shared memory, storing a bounding sphere and normal cone for 1-instruction frustum/backface culling. Storage structs use `#[repr(C)]`, `bytemuck::Pod + Zeroable`, and explicit 16-byte `vec4<f32>` alignment.",
              },
              {
                term: "Compile-Time Naga Validation",
                text: "All modular WGSL shaders under `shaders/` are validated via `naga` in `cargo test` so shader errors fail CI without requiring physical GPU hardware.",
              },
            ],
          },
          {
            type: "code",
            title: "Benchmark available GPUs locally",
            language: "sh",
            code: `cargo test --release -p aether_render --test speed -- --ignored --nocapture`,
          },
        ],
      },
      {
        id: "gaussian-splatting",
        heading: "3D Gaussian Splatting (.ply & .splat)",
        blocks: [
          {
            type: "paragraph",
            text: "Use `File > Import Gaussian splats` in the editor (or `render_import_3dgs` over MCP) to place `.ply` or `.splat` radiance captures into your scene alongside mesh entities.",
          },
          {
            type: "callout",
            tone: "warning",
            title: "Current 3DGS Scope & Scene File Size",
            text: "Imported Gaussian splats currently display base color only, are unlit by scene lights, and do not cast shadows. Splat data is embedded inside the `.aether` scene file at approximately 45 MB per million splats. Also note that GPU pass timestamp queries require hardware support and are unavailable in browser WebGPU.",
          },
        ],
      },
    ],
  },
  {
    slug: ["gameplay", "physics-audio-scripting"],
    slugPath: "gameplay/physics-audio-scripting",
    category: "Simulation & Gameplay",
    title: "Physics, Spatial Audio & Rhai Scripting",
    summary:
      "Configure XPBD bodies and joints, attach 3D spatial audio or synthesized sounds, and write hot-reloadable Rhai gameplay scripts.",
    readingMinutes: 7,
    sourceLinks: [
      { label: "SIMULATION_SPEC.md", path: "SIMULATION_SPEC.md" },
      { label: "crates/aether_agent/src/server.rs", path: "crates/aether_agent/src/server.rs" },
      { label: "examples/scripts/Player.rhai", path: "examples/scripts/Player.rhai" },
    ],
    sections: [
      {
        id: "xpbd-physics",
        heading: "Deterministic 60 Hz XPBD Physics (`aether_physics`)",
        blocks: [
          {
            type: "paragraph",
            text: "Physics advances on a fixed accumulator (`dt = 1.0 / 60.0` with 4–8 XPBD substeps and a `0.1 s` max frame delta clamp) while interpolating render poses between `prev_pose` and `curr_pose`. Pre-allocated spatial hashes and constraint buffers prevent per-tick heap allocations.",
          },
          {
            type: "list",
            items: [
              {
                term: "Supported Body & Joint Types",
                text: "Rigid bodies, cloth and jelly soft bodies, kinematic character controllers (`entity.walk(velocity)` / `entity.is_grounded()`), and Fixed, Revolute, Ball, Distance, and Spring joints.",
              },
              {
                term: "Automatic Convex Decomposition",
                text: "Moving concave `BMesh` geometry is decomposed into compound low-vertex convex hulls cached by mesh hash.",
              },
            ],
          },
        ],
      },
      {
        id: "spatial-audio",
        heading: "Lock-Free Spatial Audio (`aether_audio`)",
        blocks: [
          {
            type: "paragraph",
            text: "The main ECS thread communicates with the real-time DSP callback exclusively over a lock-free `rtrb` SPSC ring buffer—never allocating memory, locking a `Mutex`, or performing file I/O on the audio thread. Native builds output via `cpal`; `wasm32` builds use Web Audio.",
          },
          {
            type: "paragraph",
            text: "Entities can play `.wav` and `.ogg` files or zero-asset procedural synthesizer presets (such as `\"jump\"` and `\"pickup\"`) with inverse-distance attenuation, stereo panning, Doppler shift, and reverb.",
          },
        ],
      },
      {
        id: "rhai-scripting-api",
        heading: "Rhai & Visual Scripting API (`aether_script`)",
        blocks: [
          {
            type: "paragraph",
            text: "Gameplay logic can be written directly in Rhai or authored as event-driven visual node graphs in the `Script` tab (which compile to Rhai ASTs). Top-level `let` bindings belong to each entity instance and are accessed as `this.variable_name` inside lifecycle hooks.",
          },
          {
            type: "table",
            headers: ["Hook / Namespace", "Verified Functions & Properties"],
            rows: [
              [
                "Lifecycle Hooks",
                "`fn on_start()`, `fn on_fixed_update(dt)`, `fn on_collision_enter(hit)` (`hit.other`, `hit.point`, `hit.normal`, `hit.impulse`), `fn on_key_pressed(key)`",
              ],
              [
                "`entity`",
                "`get_position()`, `set_position(v)`, `move_by(v)`, `get_rotation()`, `set_rotation(deg)`, `look_at(v)`, `forward()`, `get_velocity()`, `set_velocity(v)`, `walk(v)`, `is_grounded()`, `set_color(v)`, `set_visible(b)`, `name`",
              ],
              [
                "Math & Utility",
                "`vec3(x, y, z)` (`+ - * /`, `.length()`, `.normalize()`, `dot`, `cross`, `distance`, `lerp`), `time`, `random(a, b)`, `log.info(text)`",
              ],
              [
                "`input` & `physics`",
                "`input.is_key_down(\"space\")`, `input.axis(\"horizontal\" | \"vertical\")`, `physics.apply_impulse(entity, v)`, `physics.raycast(origin, dir, reach)`",
              ],
              [
                "`audio` & `scene`",
                "`audio.play_3d(name, pos, vol)`, `audio.play_synth(preset, pos)`, `audio.play(entity)`, `audio.stop(entity)`, `scene.spawn(...)`, `scene.copy(entity, pos)`, `scene.despawn(entity)`, `scene.find(name)`",
              ],
            ],
          },
          {
            type: "code",
            title: "Complete Player.rhai from examples/scripts/Player.rhai",
            language: "rust",
            code: `let speed = 5.0;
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
    if entity.get_position().y < -10.0 {
        log.info("Fell off. Back to the start!");
        entity.set_position(vec3(0, 1, 5));
    }
}

fn on_collision_enter(hit) {
    if hit.other.exists() && hit.other.name.starts_with("Coin") {
        this.score += 1;
        audio.play_synth("pickup", hit.point);
        scene.despawn(hit.other);
        log.info(\`Coin \${this.score} of 5\`);
    }
}`,
          },
        ],
      },
    ],
  },
  {
    slug: ["build", "exporting-games"],
    slugPath: "build/exporting-games",
    category: "Build & Testing",
    title: "Exporting Games & Target Matrix",
    summary:
      "Cook `.aetherpak` archives and build stripped standalone games across all 7 supported export targets from the editor or `aether` CLI.",
    readingMinutes: 5,
    sourceLinks: [
      { label: "DEPLOY_AND_VM_SPEC.md", path: "DEPLOY_AND_VM_SPEC.md" },
      { label: "README.md#exporting-games", path: "README.md" },
      { label: "apps/aether_cli/src/lib.rs", path: "apps/aether_cli/src/lib.rs" },
    ],
    sections: [
      {
        id: "standalone-runtime-and-cooking",
        heading: "Stripped Runtime & .aetherpak Cooking",
        blocks: [
          {
            type: "paragraph",
            text: "Use `File > Export project` in the editor or `aether build` on the command line. Exported games compile `apps/aether_runtime`—omitting `aether_ui`, `aether_dcc`, and `aether_agent`—and pack cooked meshlets, convex hulls, textures, validated WGSL shaders, and Rhai scripts into a memory-mappable `.aetherpak` archive with SHA-256 incremental caching in `.aether/`.",
          },
          {
            type: "code",
            title: "Check host target readiness and export",
            language: "sh",
            code: `# Show all 7 export targets and any missing host tools
cargo run --release --bin aether -- targets

# Build a release Windows x64 package into ./examples/export/
cargo run --release --bin aether -- build \\
  --target windows-x64 \\
  --release \\
  --title "Coin Hunt" \\
  --game-version 0.1.0 \\
  examples/coin_hunt.aether`,
          },
        ],
      },
      {
        id: "export-targets-matrix",
        heading: "Supported Game Export Targets",
        blocks: [
          {
            type: "table",
            headers: ["--target ID", "Output Artifact", "Toolchain Requirements & Platform Caveats"],
            rows: [
              ["`windows-x64`", "`.zip`", "Rust (`cargo-zigbuild` + `zig` when cross-compiling)"],
              ["`linux-x64`", "`.tar.gz` (glibc 2.28+)", "`cargo-zigbuild` and `zig`"],
              ["`linux-arm64`", "`.tar.gz` (glibc 2.28+)", "`cargo-zigbuild` and `zig`"],
              ["`web-wasm`", "Web folder + `.zip`", "`wasm-pack`; must be hosted over HTTPS (or localhost) in a WebGPU browser"],
              ["`android-apk`", "`.apk` (ARM + x86)", "Android SDK & NDK, Java, Gradle, `cargo-ndk` (16 KB page-aligned; debug-signed only; touch controls not yet implemented)"],
              ["`macos-universal`", "`.app`", "macOS host or CI runner; not yet verified on physical Apple hardware"],
              ["`ios-project`", "Xcode project", "macOS host + Apple signing certificate; not yet verified on physical Apple hardware"],
            ],
          },
          {
            type: "callout",
            tone: "info",
            title: "Moving the Engine Source Directory",
            text: "Exports write to `export/` beside your `.aether` scene by default (overridable with `--out <FOLDER>`). Set the `AETHER_SOURCE` environment variable if the Aether Engine workspace path has moved.",
          },
        ],
      },
    ],
  },
  {
    slug: ["testing", "device-vm-lab"],
    slugPath: "testing/device-vm-lab",
    category: "Build & Testing",
    title: "Device & VM Lab",
    summary:
      "Run unattended playtests across QEMU Linux VMs, headless Android Emulators, and Playwright WebGPU browsers with automated regression alerts.",
    readingMinutes: 5,
    sourceLinks: [
      { label: "DEPLOY_AND_VM_SPEC.md", path: "DEPLOY_AND_VM_SPEC.md" },
      { label: "crates/aether_vm/src/profile.rs", path: "crates/aether_vm/src/profile.rs" },
      { label: "README.md#device--vm-lab", path: "README.md" },
    ],
    sections: [
      {
        id: "running-automated-playtests",
        heading: "Automated Virtual Device Soak Tests",
        blocks: [
          {
            type: "paragraph",
            text: "The `Device & VM Lab` dock panel and `aether test` CLI compile your `.aether` scene with `--telemetry`, boot the target virtual runner with strict wall-clock timeouts, stream JSON-line performance metrics, capture device PNG screenshots, and compare results against `.aether/benchmarks.json`.",
          },
          {
            type: "code",
            title: "Prepare QEMU Linux disk and run virtual device tests",
            language: "sh",
            code: `# Check virtual device readiness on this host
cargo run --release --bin aether -- profiles

# One-time Debian image preparation for QEMU Linux profiles
cargo run --release --bin aether -- prepare-linux

# Run a 20-second playtest and write screenshots
cargo run --release --bin aether -- test \\
  --profile web-desktop-webgpu \\
  --seconds 20 \\
  --screenshots ./captures \\
  examples/coin_hunt.aether`,
          },
        ],
      },
      {
        id: "calibrated-device-profiles",
        heading: "Device Profiles & Pass Thresholds",
        blocks: [
          {
            type: "paragraph",
            text: "Threshold values below come directly from `crates/aether_vm/src/profile.rs`. In addition to absolute thresholds, any run whose frame time is more than 10% slower than the median of the last five passing runs is flagged for regression review.",
          },
          {
            type: "table",
            headers: ["Profile ID", "Runner & Virtual Hardware", "Resolution", "Pass Thresholds"],
            rows: [
              [
                "`linux-low-end-4gb`",
                "QEMU · 4 CPUs · 4096 MiB RAM · Software GPU",
                "1280 × 720",
                "≥ 7.0 FPS · ≤ 200 ms P99 · ≤ 512 MiB RAM",
              ],
              [
                "`linux-mid-venus-vulkan`",
                "QEMU · 6 CPUs · 8192 MiB RAM · Venus Vulkan (Linux host)",
                "1920 × 1080",
                "≥ 55.0 FPS · ≤ 25 ms P99 · ≤ 1024 MiB RAM",
              ],
              [
                "`android-mid-arm64`",
                "Android Emulator · 4 CPUs · 4096 MiB RAM · Host GPU",
                "2400 × 1080",
                "≥ 30.0 FPS · ≤ 50 ms P99 · ≤ 1024 MiB RAM",
              ],
              [
                "`web-desktop-webgpu`",
                "Playwright Chromium · 1× CPU · Host WebGPU",
                "1920 × 1080",
                "≥ 55.0 FPS · ≤ 25 ms P99 · ≤ 512 MiB RAM",
              ],
              [
                "`web-mobile-throttled`",
                "Playwright Chromium · 4× CPU slowdown · Host WebGPU",
                "844 × 390",
                "≥ 30.0 FPS · ≤ 50 ms P99 · ≤ 512 MiB RAM",
              ],
            ],
          },
        ],
      },
    ],
  },
  {
    slug: ["automation", "native-mcp"],
    slugPath: "automation/native-mcp",
    category: "Automation & Reference",
    title: "Native MCP Server & Agent Workflows",
    summary:
      "Connect local MCP clients over stdio or loopback HTTP (`127.0.0.1:7878/mcp`), understand security boundaries, and browse all 17 exposed tools.",
    readingMinutes: 6,
    sourceLinks: [
      { label: "AGENT_FIRST_SPEC.md", path: "AGENT_FIRST_SPEC.md" },
      { label: "SECURITY.md", path: "SECURITY.md" },
      { label: "crates/aether_agent/src/server.rs", path: "crates/aether_agent/src/server.rs" },
    ],
    sections: [
      {
        id: "transports-and-registration",
        heading: "Stdio & Opt-In Loopback HTTP Transports",
        blocks: [
          {
            type: "paragraph",
            text: "`aether_agent` embeds a native JSON-RPC 2.0 Model Context Protocol server (`rmcp` 3.17) inside the desktop `aether_editor` binary. It is strictly an optional local automation interface—no AI model or remote service is bundled in the editor or game runtime.",
          },
          {
            type: "code",
            title: "Configure stdio MCP or start loopback HTTP",
            language: "json",
            code: `{
  "mcpServers": {
    "aether": {
      "command": "aether_editor",
      "args": ["--mcp-stdio", "examples/coin_hunt.aether"]
    }
  }
}`,
          },
          {
            type: "callout",
            tone: "warning",
            title: "Loopback & Origin Security Policy",
            text: "MCP over HTTP is disabled by default. Passing `--mcp-http` (or `--mcp-http=PORT`, default `7878`) binds strictly to `127.0.0.1` (`http://127.0.0.1:7878/mcp`) and enforces Origin header rejection (`403 Forbidden`) so browser pages cannot drive your open editor. Never expose port 7878 through reverse proxies to untrusted networks.",
          },
        ],
      },
      {
        id: "mcp-tool-catalog",
        heading: "Complete 17-Tool MCP Catalog",
        blocks: [
          {
            type: "paragraph",
            text: "Every tool that alters scene state executes as an atomic undo step on `aether_core::CommandBus`, and `LoadScene` is blocked whenever the open scene has unsaved user edits.",
          },
          {
            type: "table",
            headers: ["Subsystem", "Tool Name", "Behavior"],
            rows: [
              ["Scene & Viewport", "`scene_inspect`", "Read entity hierarchy, transforms, materials, lights, bounds, cameras, and undo state as JSON"],
              ["Scene & Viewport", "`scene_mutate`", "Execute `EngineCommand` list atomically as one undo step; returns created entity IDs and revision"],
              ["Scene & Viewport", "`viewport_capture`", "Render 16–4096 px PNG from editor view, camera entity, or custom `[x,y,z]` eye/target without moving user view"],
              ["3D Studio", "`dcc_create_primitive`", "Add an editable BMesh primitive entity to the scene"],
              ["3D Studio", "`dcc_edit_mesh`", "Run ordered mesh edits (`extrude`, `inset`, `bevel`, `loop_cut`, `subdivide`, `voxel_remesh`, `unwrap_uv`) atomically"],
              ["3D Studio", "`dcc_sculpt_stroke`", "Sweep a sculpting brush along a 3D path on subdivided geometry"],
              ["3D Studio", "`dcc_material_graph`", "Create, read, or rewire a cycle-checked PBR material node graph and assign to entities"],
              ["3D Studio", "`dcc_export_glb`", "Export scene or entity subtree as `.glb` in `exports/` (or base64 if scene is unsaved)"],
              ["Renderer", "`render_set_config`", "Configure `RenderTier`, debug view, GI, fog density, and TAA"],
              ["Renderer", "`render_get_stats`", "Read rolling frame time, pass GPU timings, draw calls, triangles, culled/drawn meshlets, splats, and VRAM"],
              ["Renderer", "`render_import_3dgs`", "Import local `.ply` or `.splat` 3D Gaussian Splatting capture as an entity"],
              ["Gameplay", "`physics_add_body`", "Configure rigid body, soft body (`cloth`/`jelly`), or character controller and optional joint"],
              ["Gameplay", "`audio_attach_source`", "Attach `.wav`/`.ogg` audio or synthesized preset to an entity"],
              ["Gameplay", "`script_attach`", "Attach or hot-swap Rhai script source while preserving live entity state"],
              ["Gameplay", "`pie_control`", "Play, pause, step exact `step_frames` (1/60s ticks), or stop and return script logs"],
              ["Build & Lab", "`build_export`", "Export saved scene to a target platform (supports background job polling via `wait_seconds`)"],
              ["Build & Lab", "`vm_list_profiles` / `vm_test_run`", "List virtual device readiness or run automated soak playtests returning telemetry, regression diffs, and PNGs"],
            ],
          },
        ],
      },
    ],
  },
  {
    slug: ["reference", "cli"],
    slugPath: "reference/cli",
    category: "Automation & Reference",
    title: "CLI Reference (aether & aether_editor)",
    summary:
      "Exact command-line syntax and flags verified against `apps/aether_cli/src/lib.rs` and `apps/aether_editor/src/options.rs`.",
    readingMinutes: 4,
    sourceLinks: [
      { label: "apps/aether_cli/src/lib.rs", path: "apps/aether_cli/src/lib.rs" },
      { label: "apps/aether_editor/src/options.rs", path: "apps/aether_editor/src/options.rs" },
    ],
    sections: [
      {
        id: "aether-cli-usage",
        heading: "Headless CLI (`aether`)",
        blocks: [
          {
            type: "paragraph",
            text: "The `apps/aether_cli` package compiles the `aether` binary (`cargo run --release --bin aether -- ...`). All options below accept either `--flag value` or `--flag=value`.",
          },
          {
            type: "code",
            title: "Exact `aether --help` output",
            language: "text",
            code: `Usage: aether build --target <TARGET> [OPTIONS] <SCENE>
       aether test --profile <PROFILE> [OPTIONS] <SCENE>
       aether targets | profiles | prepare-linux

  build           Export a scene (.aether) as a game
  test            Export a scene and let it play by itself on a virtual device
  targets         Show the targets and what is missing for them
  profiles        Show the virtual devices and what is missing for them
  prepare-linux   Download Debian and make the disk for virtual PCs

Options of test:
  --profile <PROFILE>     Virtual device, see \`aether profiles\`. Can be repeated
  --seconds <N>           How long to measure, 1 to 600 (default: 20)
  --screenshots <FOLDER>  Where to write a picture (<profile>.png) from each device
  --title <TITLE>         Override title used for the test run

Options of build:
  --target <TARGET>       Platform, see \`aether targets\`
  --release               Make a fast program, for players (recommended)
  --telemetry             Let the game report frame times, memory and errors
  --title <TITLE>         Name of the game (default: name of the scene)
  --game-version <N>      Version, such as 1.0
  --app-id <ID>           Id on phones, such as com.example.game
  --out <FOLDER>          Where to put the game (default: \`export\` next to the scene)`,
          },
        ],
      },
      {
        id: "aether-editor-cli-usage",
        heading: "Desktop Editor Binary (`aether_editor`)",
        blocks: [
          {
            type: "code",
            title: "Exact `aether_editor --help` output",
            language: "text",
            code: `Usage: aether_editor [OPTIONS] [SCENE]

  SCENE               Scene file to open (.aether)
  --mcp-stdio         Serve MCP on standard input and output
  --mcp-http[=PORT]   Serve MCP at http://127.0.0.1:PORT/mcp (default port 7878)
  --help              Show this help`,
          },
          {
            type: "paragraph",
            text: "When `--mcp-stdio` is active, engine logs are routed strictly to `stderr` (`RUST_LOG=warn,aether=info` by default) so JSON-RPC frames on `stdout` remain uncorrupted.",
          },
        ],
      },
    ],
  },
  {
    slug: ["troubleshooting", "known-limitations"],
    slugPath: "troubleshooting/known-limitations",
    category: "Troubleshooting",
    title: "v0.1.0 Known Limitations & Troubleshooting",
    summary:
      "Full disclosure of current v0.1.0 platform, physics, rendering, and debugging caveats plus fixes for common toolchain setup issues.",
    readingMinutes: 5,
    sourceLinks: [
      { label: "RELEASE.md#known-limitations", path: "RELEASE.md" },
      { label: "README.md", path: "README.md" },
      { label: "SECURITY.md", path: "SECURITY.md" },
    ],
    sections: [
      {
        id: "v010-disclosed-limitations",
        heading: "Disclosed v0.1.0 Limitations",
        blocks: [
          {
            type: "callout",
            tone: "warning",
            title: "Current Release Caveats (v0.1.0 — 2026-12-29)",
            text: "These limitations are documented directly in RELEASE.md and README.md so teams can evaluate target readiness accurately before starting production work.",
          },
          {
            type: "list",
            items: [
              {
                term: "Apple Hardware Verification Pending",
                text: "`macos-universal` and `ios-project` export pipelines require a macOS runner and have not yet been verified on physical Apple Silicon / Intel Mac or iOS hardware.",
              },
              {
                term: "Android Debug Signing & Touch Input",
                text: "Exported Android `.apk` packages are signed with a debug/testing keystore only (unsuitable for Google Play release upload) and mobile touch controls are not yet implemented.",
              },
              {
                term: "High-Speed Thin-Collider Tunneling",
                text: "Small physics bodies moving at high velocity may tunnel through very thin colliders; prefer thicker collision hulls or moderate projectile speeds.",
              },
              {
                term: "Script Breakpoints Not Yet Supported",
                text: "Rhai and visual scripts support live hot-reload and `log.info(...)` console output, but interactive line breakpoints are not yet implemented.",
              },
              {
                term: "3D Gaussian Splatting Shading Scope",
                text: "Imported `.ply` / `.splat` entities render unlit base colors only, do not cast shadows, and embed directly into `.aether` scene files (~45 MB per 1M splats).",
              },
            ],
          },
        ],
      },
      {
        id: "common-setup-troubleshooting",
        heading: "Common Host & Runtime Fixes",
        blocks: [
          {
            type: "table",
            headers: ["Symptom", "Cause", "Resolution"],
            rows: [
              [
                "Linux build fails on `alsa` / `wayland` / `xkbcommon`",
                "Missing native system `-dev` headers",
                "Install `libasound2-dev libudev-dev pkg-config libxkbcommon-dev libwayland-dev libx11-dev libvulkan-dev`",
              ],
              [
                "WebGPU game export fails to start in browser",
                "Opened via `file://` or plain HTTP on non-localhost origin",
                "Serve `web-wasm` output over HTTPS (or `http://localhost`) in a browser with WebGPU enabled",
              ],
              [
                "`linux-low-end-4gb` QEMU profile fails or runs slowly on Windows",
                "Missing Debian VM disk or disabled hypervisor",
                "Enable *Windows Hypervisor Platform* in Windows Features and run `aether prepare-linux` once",
              ],
              [
                "`aether build` cannot locate engine runtime crates",
                "Scene exported outside original workspace location",
                "Set `AETHER_SOURCE=/absolute/path/to/Aether` before running `aether build`",
              ],
              [
                "HTTP `403 Forbidden` when calling `127.0.0.1:7878/mcp`",
                "Request carries a browser `Origin` header",
                "Connect from a local non-browser MCP client (stdio or local HTTP client without `Origin`)",
              ],
            ],
          },
        ],
      },
    ],
  },
];

export function getDocBySlug(slug: string[]): DocPage | undefined {
  const joined = slug.join("/");
  return DOC_PAGES.find((page) => page.slugPath === joined);
}

export function getDocNeighbors(slugPath: string): {
  prev: DocPage | null;
  next: DocPage | null;
} {
  const index = DOC_PAGES.findIndex((p) => p.slugPath === slugPath);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? DOC_PAGES[index - 1] : null,
    next: index < DOC_PAGES.length - 1 ? DOC_PAGES[index + 1] : null,
  };
}

export function getDocsGroupedByCategory(): DocCategoryGroup[] {
  const map = new Map<string, DocPage[]>();
  for (const page of DOC_PAGES) {
    const list = map.get(page.category) ?? [];
    list.push(page);
    map.set(page.category, list);
  }
  return Array.from(map.entries()).map(([category, pages]) => ({
    category,
    pages,
  }));
}
