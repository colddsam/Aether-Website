# Site Map & UX Requirements

## Primary audience and user jobs

1. **First-time visitor:** understand what Aether is and why it is different.
2. **Potential user:** evaluate editor, 3D Studio, renderer, gameplay systems, scripting and automation.
3. **New user:** install the editor, create/open a scene, run an example and understand the workflow.
4. **Existing user:** find docs, commands, target requirements, release notes and troubleshooting.
5. **Contributor:** find source code, license, issues, security policy and contribution path.

## Main navigation

- Overview
- Features
- Docs
- Download
- GitHub (external)

Make Download and Docs visually prominent but not oversized. Use one consistent nav system across routes. The mobile version should be a carefully designed drawer or full-screen sheet, not a squeezed desktop nav.

## Recommended routes

### `/` — Home

- Hero with a specific one-sentence positioning statement and two clear calls to action: Download and Explore Docs.
- One authentic editor/viewport visual. Prefer repository screenshots or captured application visuals. If none exist, use a bespoke technical diagram or a clearly labelled interface schematic.
- Quick capability strip (Rust, wgpu, ECS, WebGPU, MIT) only when facts are verified.
- Feature narrative: editor + 3D Studio, renderer, gameplay systems, export/testing, MCP.
- A compact “from scene to build” workflow diagram.
- Platform/export summary with a caveat link.
- Latest release block driven by real release metadata.
- Footer with documentation, GitHub, issues, security, license and social links only if real.

### `/features` — Feature overview

Use editorial sections, not six identical cards. Detail the capability groups and link to the relevant technical docs.

### `/features/[slug]` — Feature details

Recommended subjects:
- `editor-and-ecs`
- `3d-studio`
- `gpu-renderer`
- `physics-audio-scripting`
- `export-pipeline`
- `device-vm-lab`
- `agent-workflows`

Each page should explain the problem, capabilities, actual workflow, relevant source module, platform notes and next docs. Only create detail pages for groups with enough verified material.

### `/download` — Downloads

- Live current release version, release date and release notes link.
- Platform tabs/selector for Windows, Linux and macOS editor packages.
- Only show a download button when a matching binary asset is present in the actual GitHub release `assets[]` list.
- If there is no matching binary, say so plainly and give the source build instructions.
- Distinguish editor installers/archives from game-export target formats.
- Show system requirements and known limitations close to the download choices.
- Include SHA-256 only if a checksum is published or generated and verified; never invent it.

### `/docs` — Documentation home

A searchable entry point with getting started, editor, 3D Studio, rendering, scripting, exporting, automation/MCP, testing, and troubleshooting tracks.

### `/docs/[...slug]` — Documentation

- Left sidebar on desktop, collapsible navigation on mobile.
- Breadcrumbs and section table of contents.
- Syntax-highlighted code blocks with copy action.
- Prev/next navigation.
- Search that actually indexes the docs content.
- Version/source notice when relevant.
- Direct source links to matching repository markdown/spec files.

Suggested initial docs:
- `getting-started/requirements`
- `getting-started/install-and-run`
- `getting-started/first-scene`
- `editor/overview`
- `editor/3d-studio`
- `rendering/tiers-and-capabilities`
- `gameplay/physics-audio-scripting`
- `build/exporting-games`
- `testing/device-vm-lab`
- `automation/native-mcp`
- `reference/cli`
- `troubleshooting/known-limitations`

Do not create a fake exhaustive API reference. Link to Rust API/source where full API documentation is not published.

### `/releases`

Show release history using GitHub release metadata. Include version, date, notes and genuine release assets.

### `/about` or `/community`

Optional. Add only if it offers meaningful information: project values, contributing, GitHub issues/discussions. Do not create an invented team page or fake community statistics.

## Interaction details

- Global nav has visible active state and working keyboard interaction.
- Docs search supports keyboard focus and a clear empty state.
- Code copy buttons show “Copied” feedback and announce the state accessibly.
- Tabs use correct ARIA semantics and are usable by keyboard.
- Anchor links and TOC reflect the current section.
- Downloads clearly distinguish available, unavailable and source-only states.
- Accordions must use real state and keyboard-accessible semantics.
- All external links to GitHub, docs and source should have intentional labels and safe new-tab behavior when appropriate.
