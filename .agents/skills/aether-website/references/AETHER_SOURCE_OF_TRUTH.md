# Aether Engine — Product Source of Truth

**Repository:** https://github.com/colddsam/Aether  
**Current release observed:** `v0.1.0` — initial public release, 2026-12-29  
**License:** MIT  
**Last checked for this starter:** 2026-12-29

> Re-check the live repository before publishing or changing claims. This is a starter snapshot, not a replacement for the source repository.

## Product definition

Aether Engine is a modular, cross-platform Rust game engine and editor built on `wgpu`. It combines a dockable desktop/WebGPU editor, a built-in 3D modelling and sculpting studio, a tiered GPU-driven renderer, physics, spatial audio, Rhai and visual scripting, multi-platform game export, an integrated device/VM test harness, and a native MCP server for local agent tooling.

## Feature inventory

### 1. Core and editor

- Archetype ECS scene graph.
- Serializable `CommandBus` and undo/redo history.
- `.aether` scene persistence.
- Dockable `egui`/`wgpu` editor for native desktop and WebGPU/WASM.
- Editor UI areas described in the agent-first spec include viewport, outliner, inspector, asset browser, shader/material node graph, timeline and profiler. Validate which are fully present in the current editor before presenting each as a user-facing panel.

### 2. Built-in 3D Studio (`aether_dcc`)

- Half-Edge/BMesh modelling topology.
- Edit Mode operations: vertex/edge/face selection, extrude, inset, bevel, loop cut, merge, normal recalculation and subdivision as documented in the relevant source/spec.
- Sculpting brushes and UV unwrapping.
- Node-based PBR shader graph compiled to WGSL.
- `.glb` export.
- When explaining the tools, distinguish implemented UI affordances from lower-level architecture notes. Verify against editor source/screenshots when making detailed UI claims.

### 3. Tiered GPU-driven renderer (`aether_render`)

- Built on `wgpu` and WGSL.
- Tier 0: WebGPU/integrated-GPU path with clustered lighting, cascaded shadow maps and TAA.
- Tier 1: meshlet culling, visibility buffer and screen-space GI.
- Tier 2: meshlet LOD, ReSTIR GI and volumetric fog.
- 3D Gaussian Splatting import for `.ply` and `.splat` files. The README notes current imported splats are base-colour only, unlit and do not cast shadows.
- Avoid advertising unverified frame rates or performance superiority. Renderer tier capabilities are feature descriptions, not benchmark claims.

### 4. Physics, audio and scripting

- Physics: rigid bodies, soft bodies (cloth/jelly), character controllers, joints and convex decomposition.
- Spatial audio: `.wav` and `.ogg`, synthesized presets, distance attenuation, stereo panning, Doppler shift and reverb.
- Scripting: Rhai scripts and visual logic graphs.
- The README describes script hooks such as `on_start()`, `on_fixed_update(dt)`, `on_collision_enter(hit)` and `on_key_pressed(key)`.
- Play-in-Editor controls: Play, Pause, Step and Stop. Stopping restores scene state while preserving script edits.
- The release notes state script debugging does not yet support breakpoints.

### 5. Build and export

The `aether` CLI and editor export pipeline are documented for these game output targets:

| Target | Output described by README | Qualification |
|---|---|---|
| Windows x64 | `.zip` | Build pipeline requirements may vary by host/cross-compilation setup. |
| Linux x64 | `.tar.gz` | README states glibc 2.28+ for the documented release target. |
| Linux ARM64 | `.tar.gz` | Verify current workflow and host requirements. |
| WebGPU/WASM | Web folder and `.zip` | Requires HTTPS and a WebGPU-capable browser. |
| Android | `.apk` | Release notes say APKs are debug-signed only; mobile touch controls are not implemented. |
| macOS Universal | `.app` | macOS host or release workflow; physical Apple hardware verification is not complete per release notes. |
| iOS | Xcode project | Requires macOS host and Apple signing certificate; physical Apple hardware verification is not complete per release notes. |

Do not present this table as a list of editor installers. It describes **game export targets**.

### 6. Device & VM Lab (`aether_vm`)

- `aether test` / Device & VM Lab builds scenes and runs automated playtests across device profiles.
- Captures frame times, memory usage, errors and screenshots.
- Profiles documented include low-end Linux/QEMU, Linux with Vulkan GPU passthrough, Android emulator, desktop WebGPU browser, and throttled mobile WebGPU browser.
- Benchmark history is written to `.aether/benchmarks.json`; the README describes a frame-time regression threshold against recent passing runs.

### 7. Native MCP server (`aether_agent`)

- Native MCP server can be run over stdio with `aether_editor --mcp-stdio`.
- Optional HTTP transport requires `--mcp-http` and binds to `127.0.0.1:7878/mcp`.
- HTTP MCP is disabled by default; the security policy says it binds to loopback and rejects requests with an Origin header.
- Exposed tool families include scene inspect/mutate, viewport capture, DCC modeling/sculpting/material graphs, rendering config/stats/3DGS import, physics/audio/scripts/Play-in-Editor control, build export, VM profiles and VM test runs.
- Position it as **local agent automation/integration**. The website must not imply the engine embeds a hosted AI service or sends projects to an external AI provider.

## Quick start facts

- Rust 1.95+ (Edition 2024) is the documented prerequisite.
- Optional WebGPU browser target: `rustup target add wasm32-unknown-unknown` and `cargo install trunk`.
- Native editor: `cargo run --release -p aether_editor`.
- Native editor with MCP HTTP: `cargo run --release -p aether_editor -- --mcp-http`.
- Web editor development: `cd apps/aether_editor && trunk serve --release`.
- MCP over HTTP is disabled by default; the web build does not include the MCP server.

Use source documentation to verify OS-specific dependencies before writing detailed installation steps.

## v0.1.0 known limitations to disclose

The release notes dated 2026-12-29 explicitly list:

1. macOS Universal and iOS export pipelines require a macOS runner and have not yet been verified on physical Apple hardware.
2. Exported Android APK packages use debug signing only and mobile touch controls are not yet implemented.
3. High-speed small physics bodies may tunnel through thin colliders.
4. Script debugging does not yet support breakpoints.

Do not bury these in tiny legal text. Put a concise “Known limitations” or “Platform notes” section on the download/docs pages and link to full release notes.

## License and privacy facts

- Repository license: MIT. Preserve the required copyright and permission notice when redistributing.
- Terms state users may use Aether to create and distribute commercial or non-commercial games and retain IP in their own created content.
- Terms state the engine runs locally and does not collect telemetry by default.
- Imported assets and third-party dependencies retain their own licensing obligations; do not promise every bundled dependency is MIT.

## Source paths to inspect in the engine repo

- `README.md`
- `RELEASE.md`
- `ROADMAP.md`
- `ARCHITECTURE.md`
- `AGENT_FIRST_SPEC.md`
- `DCC_SPEC.md`
- `RENDER_SPEC.md`
- `SIMULATION_SPEC.md`
- `DEPLOY_AND_VM_SPEC.md`
- `SECURITY.md`
- `TERMS_AND_CONDITIONS.md`
- `LICENSE`
- `apps/`, `crates/`, `examples/`, `shaders/`, and `.github/workflows/`
