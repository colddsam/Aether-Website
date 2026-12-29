# MASTER PROMPT — Build the Official Aether Engine Website

You are working inside the **Aether-Website-Antigravity-Starter** workspace. Build a complete, production-quality official website for my game engine, **Aether Engine**.

## Your mission

Create a polished product website where developers can:

1. Understand what Aether Engine is and how it differs technically.
2. Explore the real engine features and architecture.
3. Download the engine/editor from verified release assets.
4. Read practical documentation and tutorials.
5. Browse releases, compatibility notes, license and security information.
6. Find the source repository and contribute.

The engine repository is:

`https://github.com/colddsam/Aether`

The source should be available locally at `reference/Aether/`. If it is not present, use the setup script or ask me only if access is genuinely impossible. Do not waste time asking for information already present in this workspace.

## Non-negotiable instructions

- Read `GEMINI.md`, `.agents/rules/quality-and-claims.md`, and the complete `aether-website` skill with all reference documents.
- Inspect the actual game engine repository before making product claims. Read its current README, release notes, architecture, roadmap, subsystem specs, license, security policy, terms and relevant code/assets.
- The game engine source tree is **read-only** for this task. Build the website in `site/` only.
- Do not stop after producing a plan or design mockup. Implement the actual website, run it, inspect it, fix issues and verify it.
- Use current official framework documentation and current stable, compatible package versions. Do not assume old Next.js or Tailwind APIs.
- Do not fabricate screenshots, benchmark figures, download URLs, release files, platform support, testimonials, developer quotes, company logos or usage statistics.
- Treat the site's visual design as a serious product design project. Do not output an AI-sloppy template.

## Product context to validate against the repository

Aether is a modular, cross-platform Rust game engine and editor built on `wgpu`. The current repository describes:

- ECS core, CommandBus, undo/redo and `.aether` scene persistence.
- Dockable desktop and WebGPU editor.
- Integrated 3D Studio with BMesh modelling, sculpting, UV tools, PBR node graphs and GLB export.
- Tiered GPU-driven renderer, meshlet culling, visibility buffer, GI, volumetric fog, TAA and 3D Gaussian Splatting import.
- Rigid/soft-body physics, character controllers and joints.
- Spatial audio and Rhai/visual scripting.
- Play-in-Editor controls and script hot reload (verify the exact current implementation).
- Multi-platform game export and CLI.
- Device/VM test harness using QEMU, Android Emulator and Playwright/WebGPU profiles.
- Native MCP server for local editor and build/test automation.

The v0.1.0 release notes dated 2026-12-29 list known limitations. Verify the live release notes and disclose current limitations. Do not hide them.

## Desired design quality

The site should feel like a premium, thoughtfully art-directed developer tool. Think **technical workstation meets modern creative software**.

Use the supplied visual direction as the starting system:

- Deep graphite/ink surfaces, clear off-white typography and a restrained cool-cyan accent.
- A carefully considered typographic hierarchy; clean sans-serif for reading and mono for code/metadata.
- A deliberate grid, asymmetrical feature storytelling, precise spacing and fine borders.
- Strong content hierarchy with editorial rhythm rather than every section looking like the same card grid.
- Real Aether screenshots and sample assets whenever available.
- Bespoke technical diagrams when they communicate actual engine architecture.
- Subtle, purposeful motion; respect reduced-motion preferences.

Do not use:

- Generic centered hero + purple gradient blob + repeated three-card sections.
- Glassmorphism as a default visual style.
- Random 3D stock art or AI-generated editor screenshots.
- Fake dashboards, fake terminal output, fake performance numbers, fake testimonials or fake logo walls.
- Decorative controls, dead buttons, fake progress bars or interactions that do nothing.
- Excessive glows, floating orbs, bouncy motion, scroll-jacking or cursor-following effects.

You may take narrow structural inspiration from Godot's product/download/docs hierarchy, Bevy's concise technical feature storytelling, Three.js's examples-and-docs discoverability, and Unity's resource taxonomy. Do not copy their visual identity or page layouts. The final site must look like Aether.

## Technical implementation direction

Implement under `site/` using:

- Current stable Next.js App Router + React + TypeScript.
- Current stable Tailwind CSS, with CSS variables for the visual system.
- MDX or an equally maintainable typed local-content system for docs.
- Lucide icons or a similarly consistent SVG icon system.
- Motion library only for interactions that benefit from animation.
- Reusable components, typed content models, server components by default and client components only for genuine interactions.
- Good SEO metadata, sitemap, robots rules, Open Graph basics, and a favicon/brand mark built from an original, simple Aether wordmark or geometric mark.

If a suitable `site/` app already exists, inspect it and preserve its working setup instead of overwriting it. If it is empty, initialize it cleanly. Keep the package manager and lockfile consistent.

## Required pages and capabilities

### 1. Home `/`

Create a memorable hero with:
- A short, technically credible headline.
- A one-sentence explanation that tells visitors what Aether is.
- Primary CTA: Download Aether.
- Secondary CTA: Explore Documentation.
- A high-quality product visual: an actual editor capture if available; otherwise a custom architecture/viewport composition that is clearly illustrative.

Below the hero, create a strong narrative that introduces the engine's key systems without generic repeated cards. Show the workflow from editing a scene to running and exporting a game. Surface latest release information using real release metadata. Provide a platform/export summary and link to known limitations.

### 2. Feature overview `/features`

Create meaningful sections for:
- Editor and ECS foundation.
- Built-in 3D Studio.
- GPU-driven renderer and 3DGS.
- Physics, spatial audio and scripting.
- Cross-platform build/export.
- Device and VM testing.
- Local agent workflows through MCP.

Explain each feature using actual source facts, a clear benefit, and a path to documentation. Avoid unsubstantiated comparisons.

Create focused detail pages under `/features/[slug]` for the groups with enough verified material. Do not create thin pages just to inflate the route count.

### 3. Downloads `/download`

This page is critical.

- Fetch the latest release from `https://api.github.com/repos/colddsam/Aether/releases/latest` on the server or through a cached route handler.
- Parse the actual release tag, name, publish date, body, HTML URL and attached assets.
- Match the OS/architecture to actual asset names and `browser_download_url` values.
- Show genuine file size and filename where available.
- If an asset is missing, do not invent the link. Explain that a matching prebuilt package is not attached and link to the release page and source-build docs.
- Show editor downloads separately from export targets for games.
- Include Rust/toolchain requirements and other OS-specific prerequisites from current source docs.
- Present Android, macOS and iOS caveats honestly.
- Provide a “Build from source” path.

Handle loading, offline/error, GitHub rate-limit and empty-assets states with polished UI.

### 4. Documentation `/docs` and `/docs/[...slug]`

Create a complete documentation experience, not a blog feed:
- Docs home with clear “Start here” pathways.
- Desktop sidebar and mobile navigation.
- Breadcrumbs, table of contents, code syntax highlighting, copy buttons, previous/next links and source references.
- Real content for getting started, install/run, editor, 3D Studio, rendering, physics/audio/scripting, exports, VM testing, MCP and troubleshooting.
- Search that indexes the actual published docs and navigates to real pages.
- Source links back to README/spec files and source locations where appropriate.

Do not invent undocumented CLI flags, API types or installation steps. Where instructions vary by OS, say so and link to the authoritative source.

### 5. Releases `/releases`

Render release history from GitHub release metadata. Make release version, date, changelog and attached assets easy to scan. Keep the current release notes and known limitations visible.

### 6. Additional trust pages

Add concise pages/sections for:
- License (MIT, with third-party license caveat).
- Security / responsible vulnerability reporting.
- Terms and privacy, accurately reflecting the current repository files.
- Contributing / GitHub issues and discussions, only if links are real.

## Interaction requirements

Implement, test and polish:

- Sticky responsive navigation with clear active state and a usable mobile menu.
- Real page navigation and anchor scrolling.
- Working docs sidebar and docs search.
- Copyable code snippets with visible and accessible “Copied” feedback.
- Accessible tabs for platform selection or renderer tiers if used.
- Working accordions only where they improve information density.
- Release asset buttons that use verified release URLs.
- Accessible focus states, keyboard navigation, and `prefers-reduced-motion` support.
- Loading, empty, error, disabled and unavailable states.

Do not add an interaction merely to make the page look interactive.

## Quality and verification gates

Before calling the task complete:

1. Run the app and inspect it in a browser at desktop and mobile widths.
2. Check every route and nav item.
3. Test every CTA and external link.
4. Test downloads with at least one real asset match and with no matching asset (mock the fetch in tests if necessary; do not fake a user-visible download).
5. Test docs search and code copy.
6. Check keyboard navigation, visible focus, accessible labels and reduced motion.
7. Run lint, typecheck and production build. Add tests for important release parsing and asset matching logic.
8. Fix layout overflow, hydration warnings, broken images, console errors, dead links and TypeScript errors.
9. Confirm the engine source directory is unchanged.

Do not report checks as passed unless they were actually run.

## Working style

Be autonomous and make reasonable design decisions based on these instructions. Do not stop to ask for approval for ordinary implementation choices. If a truly essential asset or environment dependency is unavailable, build the best honest fallback and record the blocker.

Work in stages:
1. Reconnaissance and source-of-truth audit.
2. Architecture and visual system.
3. Core components and navigation.
4. Homepage and feature pages.
5. Downloads and release integration.
6. Documentation system and content.
7. Trust pages, SEO and responsive polish.
8. Verification and final walkthrough.

Start now. Read the workspace instructions and skill first, inspect the Aether source, then implement the complete website in `site/`. Do not return only a plan.
