# Aether Engine Website — Antigravity Starter

A ready-to-open workspace for building the official Aether Engine product website with Google Antigravity IDE.

This bundle contains the master build prompt, persistent project instructions, an Antigravity Agent Skill, a source-of-truth feature brief, UX/site map, visual direction, reference websites, and a helper script to place the engine repository beside the website project.

## 1. Prepare the workspace

**Recommended:** keep the website and engine source together in this workspace so Antigravity can inspect the real implementation and documentation.

On Windows PowerShell:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\scripts\setup-engine-source.ps1
```

Or manually:

```powershell
git clone --depth 1 https://github.com/colddsam/Aether.git reference/Aether
```

The engine repository is reference-only. Do not modify it while building the website unless explicitly asked.

## 2. Open in Antigravity

1. Extract this folder.
2. Open **the extracted `Aether-Website-Antigravity-Starter` folder** as the Antigravity workspace (not only the `site` subfolder).
3. Wait for Antigravity to index the workspace.
4. Check that the `aether-website` skill appears in Customizations. You can also invoke it directly with `/aether-website`.
5. Open `MASTER_PROMPT.md`, copy its full contents into the agent chat, and tell the agent to execute it. The prompt instructs the agent to implement the website in `site/`.

## 3. Expected project layout after the agent builds the site

```text
Aether-Website-Antigravity-Starter/
├── GEMINI.md                         # Always-on workspace instructions
├── MASTER_PROMPT.md                  # One-shot end-to-end build prompt
├── .agents/
│   ├── rules/                         # Persistent quality and accuracy rules
│   └── skills/
│       └── aether-website/
│           ├── SKILL.md               # Antigravity skill
│           └── references/            # Product facts, UX, design, sources
├── reference/
│   └── Aether/                        # Cloned engine source (gitignored)
├── scripts/
│   └── setup-engine-source.ps1
└── site/                              # Actual Next.js website created by agent
    ├── app/
    ├── components/
    ├── content/
    ├── public/
    └── ...
```

## 4. What the website should contain

- A premium product landing page for Aether Engine.
- Feature pages explaining the editor, 3D Studio, renderer, physics/audio/scripting, export pipeline, VM/device lab, and native MCP integration.
- A real download page driven by the GitHub Releases API, with safe fallbacks when a platform binary is not attached.
- Searchable, navigable documentation based on the repository's README, release notes, architecture and subsystem specifications.
- Release notes, platform support, license, security, terms, and contribution links.
- Responsive navigation, mobile layouts, accessible interactions, and polished motion.

## 5. Important accuracy note

The repository's v0.1.0 release notes identify known limitations. The website must show them honestly. In particular, Android APKs are debug-signed and mobile touch controls are not yet implemented; macOS/iOS export paths are not yet verified on physical Apple hardware; fast small physics bodies may tunnel through thin colliders; and script debugging does not yet have breakpoints. See the source notes in `.agents/skills/aether-website/references/AETHER_SOURCE_OF_TRUTH.md`.

The website must query the actual GitHub release assets before rendering download buttons. Never invent a binary URL or treat GitHub's auto-generated source archives as engine installers.

## 6. Run and verify

After Antigravity creates the app, follow `site/README.md` for the actual commands. The expected development loop is usually:

```bash
cd site
npm install
npm run dev
```

The exact scripts and dependencies must match the package manager and current framework setup that the agent creates. Before finishing, have Antigravity run lint, typecheck, production build, link checks, and responsive/accessibility checks.

## Reference links

- Engine source: https://github.com/colddsam/Aether
- Releases: https://github.com/colddsam/Aether/releases
- Antigravity Skills docs: https://antigravity.google/docs/skills/
- Godot: https://godotengine.org/
- Bevy: https://bevy.org/
- Three.js: https://threejs.org/
