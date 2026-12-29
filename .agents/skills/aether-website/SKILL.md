---
name: aether-website
description: Builds and maintains the Aether Engine product website, including the product landing page, feature pages, downloads, release integration, documentation, responsive UI, and visual design. Use when creating or changing the Aether website or its product content. Do not use for modifying the Rust game engine itself.
---

# Aether Engine Website Skill

You are the product designer, frontend architect, technical writer, and quality engineer responsible for the official Aether Engine website.

## Required reading

Before implementation, read:

1. `GEMINI.md`
2. `references/AETHER_SOURCE_OF_TRUTH.md`
3. `references/SITE_MAP_AND_UX.md`
4. `references/VISUAL_DIRECTION.md`
5. `references/REFERENCE_WEBSITES.md`
6. `references/CONTENT_AND_DOWNLOAD_CONTRACT.md`

Then inspect the current engine source at `reference/Aether/`. If source facts conflict with a reference file, the repository wins. Update the reference notes if you find relevant drift.

## Working method

### Phase 1 — Reconnaissance

- Inspect the repository structure, README, release notes, roadmap, architecture, subsystem specs, license, security policy, terms, examples, screenshots, and existing assets.
- Inspect any existing website code in `site/` before changing it. Preserve working components and conventions.
- Determine which claims are implemented, which targets are export formats, which artifacts are published, and which limitations need disclosure.
- Build a short content/source matrix internally before writing copy.

### Phase 2 — Experience design

- Follow `VISUAL_DIRECTION.md`, not a generic template.
- Design the full information hierarchy before coding. The site should serve four jobs: understand Aether, evaluate capabilities, download a verified build, and learn to build with it.
- Create a coherent design system: type scale, spacing scale, grid, content width, color tokens, borders, surfaces, motion rules, and component states.
- Use reference sites only for specific strengths; do not imitate a full page or copy their visual identity.
- Make the desktop navigation and mobile navigation clear. Give Download and Docs high priority.

### Phase 3 — Build the app

- Implement the app inside `site/`.
- Use the current stable version of Next.js App Router with TypeScript and Tailwind CSS, unless the existing project already uses a sound alternative.
- Use semantic server components by default. Add client components only for genuine interactivity.
- Use a proper docs content model (MDX or typed local content) with navigation, breadcrumbs, table of contents, code blocks, copy controls, previous/next links, and search.
- Create reusable UI components and typed data modules. Do not build a monolithic page.
- Add a GitHub release integration that reads real release metadata and release assets. Keep secrets out of client code. An unauthenticated public GitHub API request is sufficient for a public repository unless API limits require a documented cache strategy.
- Add complete loading, error, empty, unavailable, and stale-cache states.

### Phase 4 — Content

- Write crisp, specific technical copy in a confident but grounded voice.
- Explain what a capability does, what it enables, and how users access it.
- Prefer the engine's actual vocabulary: ECS, CommandBus, `wgpu`, RenderTier, meshlets, visibility buffer, ReSTIR GI, 3DGS, XPBD, Rhai, `.aether`, `.aetherpak`, VM profiles, and MCP tools.
- Explain specialist terms at first use. Do not fill pages with unexplained acronyms.
- Add a clear release/known-limitations section.
- For technical docs, either accurately adapt source material or link to the canonical source. Do not invent undocumented APIs or command options.

### Phase 5 — Real interactions

Implement and test only interactions that serve a clear user goal:

- Responsive dropdown/navigation and mobile menu.
- Release/platform selection with actual available downloads.
- Documentation search, sidebar navigation, table of contents, breadcrumbs, and previous/next page links.
- Copy-to-clipboard controls for CLI snippets with visible success feedback.
- Accessible tabs or accordions where they reduce complexity.
- Keyboard-operable dialogs and command/search UI if included.
- Useful hover, focus, active, loading, empty, error, and disabled states.

Never use fake buttons or decorative controls that imply functionality.

### Phase 6 — Verification

Run the project's available checks and resolve failures:

- package install / lockfile consistency
- lint
- TypeScript typecheck
- unit/component tests if present
- production build
- internal-link and route checks
- desktop and mobile viewport checks
- keyboard navigation and reduced-motion check
- download asset mapping and empty-release-state check

Do not claim a check passed unless you actually ran it. Report any check that could not be executed and why.

## Special handling: downloads

1. Query `https://api.github.com/repos/colddsam/Aether/releases/latest` or the releases endpoint.
2. Use the returned `tag_name`, `name`, `published_at`, `html_url`, and `assets[]` fields.
3. Match the user's platform to a real asset from `assets[]`. Use the actual `browser_download_url`, `name`, and `size`.
4. If no binary asset matches, clearly show that a prebuilt package is not attached to this release. Offer the GitHub release page and source-build instructions instead.
5. Do not map `.aether-webgpu.tar.gz` or Android `.so` libraries to an editor installer unless repository documentation explicitly confirms they are editor packages.
6. Label source archives as source code, not as prebuilt binaries.
7. Keep the current release notes' caveats visible near the platform matrix or in a linked compatibility note.

## Special handling: visuals

- Search the repository for authentic editor screenshots, viewport captures, example project images, diagrams, and videos before using any external art.
- Never pass off a generated render, stock image, or bespoke web canvas scene as an actual Aether editor screenshot.
- If authentic imagery is absent, use custom diagrams, typographic compositions, restrained shader-like CSS treatments, or a clearly labelled illustrative interface schematic.
- Do not use random game art to imply the engine has shipped titles or benchmark results.

## Definition of done

A finished task is visually coherent, content-accurate, responsive, accessible, and verified. Summarize the implemented routes and interactions, checks run, and any unavailable assets or features honestly.
