# Aether Engine Website — Workspace Instructions

## Mission
Build and maintain a professional public-facing website for Aether Engine in `site/`. The website is the product's home: visitors must understand what Aether is, evaluate its actual capabilities, download a verified release, and learn how to use it.

## First action on every substantial task
1. Read this file and `.agents/skills/aether-website/SKILL.md`.
2. Inspect `reference/Aether/` if it exists. Read its current README, RELEASE, ROADMAP, ARCHITECTURE, LICENSE, SECURITY, TERMS_AND_CONDITIONS and subsystem specs. If the source folder is missing, use the repository URL in the source brief and explain that source-level validation is unavailable.
3. Read the relevant reference note under `.agents/skills/aether-website/references/`.
4. Verify claims against current source. Repository content outranks this starter's notes if the repository has changed.

## Source-of-truth rules
- Engine repository: https://github.com/colddsam/Aether
- Do not invent features, performance numbers, release artifacts, supported targets, testimonials, community metrics, or product screenshots.
- Keep editor download targets separate from targets that games can be exported to.
- Pull release version, published date, assets and asset URLs from the GitHub Releases API at runtime or build time. If no matching binary asset exists, show a disabled/unavailable state with a link to the release page and instructions to build from source.
- Never link a Download button to a GitHub source-code ZIP unless its label explicitly says Source code.
- Disclose the limitations listed in the current release notes.
- Treat the GitHub repository as read-only while implementing the website. Never edit engine source as a side effect.

## Product positioning
Present Aether as a modular, cross-platform Rust game engine and editor built on `wgpu`. Its differentiators include a dockable editor, integrated 3D Studio, tiered GPU-driven renderer, 3D Gaussian Splatting import, physics, spatial audio, Rhai and visual scripting, multi-platform game export, device/VM testing, and an opt-in native MCP server.

Do not describe Aether as a finished AAA engine, a Unity/Godot replacement, an AI game generator, or a proven high-performance engine unless the repository provides evidence for the exact claim. Present MCP as an optional local automation interface, not as AI functionality built into the game runtime.

## Design and engineering standards
- Build a bespoke, editorial, technically literate product site. It must look art-directed, not like a generated SaaS landing-page template.
- Prefer clear hierarchy, a deliberate grid, strong typography, controlled color, real engine imagery, concise copy, generous spacing, and precise details.
- Use the visual direction document as the design system. Keep effects purposeful and restrained.
- No generic gradient blob hero, glassmorphism everywhere, floating pill-card grids, cursor-following decoration, fake stats, fake testimonials, fabricated partner logos, stock AI imagery, or gratuitous animation.
- Every interactive element must have a working action and visible state. No dead buttons or decorative controls that look functional.
- Build responsive layouts from mobile upward. Respect reduced-motion preferences. Ensure keyboard access, visible focus states, semantic HTML, and sufficient color contrast.
- Use reusable components and typed content data. Avoid giant single-file pages and duplicated content.
- Use current stable, compatible framework dependencies and verify them against official documentation. Do not blindly use deprecated APIs.

## Implementation boundaries
- All website implementation belongs under `site/`.
- Do not delete or overwrite the starter documentation.
- Do not modify `reference/Aether/` or its Git history.
- Do not add secrets, private tokens, signing keys, or `.env` files to source control.
- If a task requires a real binary, screenshot, video, or live demo that is not present, do not fabricate it. Provide a clear placeholder state and document the missing asset.

## Completion criteria
A task is not done merely because the homepage renders. Verify the affected routes, working links and controls, mobile layouts, loading and empty states, accessibility basics, TypeScript, lint, and production build. Summarize what changed and list any real blockers.
