# Content, Source Links & Download Contract

## Writing voice

- Technical, direct, confident, and human.
- Explain what a system does before listing its internals.
- Use short paragraphs, active verbs, specific headings and useful examples.
- Avoid phrases such as “revolutionary”, “unleash your creativity”, “limitless possibilities”, “industry-leading”, “blazing fast” and “game-changing”.
- Do not make comparisons to Unity, Unreal or Godot unless the claim is precise, relevant and supported.

## Source map for site copy

| Website subject | Repository source |
|---|---|
| Overview and quick start | `README.md` |
| Version and limitations | `RELEASE.md` |
| Architecture | `ARCHITECTURE.md` |
| Milestones | `ROADMAP.md` |
| MCP / agent mode | `AGENT_FIRST_SPEC.md`, `SECURITY.md`, `README.md` |
| 3D Studio | `DCC_SPEC.md`, `README.md` |
| Renderer | `RENDER_SPEC.md`, `README.md` |
| Physics, audio, scripting | `SIMULATION_SPEC.md`, `README.md` |
| Export and VM testing | `DEPLOY_AND_VM_SPEC.md`, `README.md`, `RELEASE.md` |
| License | `LICENSE` |
| Terms and privacy | `TERMS_AND_CONDITIONS.md` |

Where a technical page includes an important command or API name, link to the corresponding source document or code location.

## Download integration requirements

Use GitHub's public release metadata for:

`https://api.github.com/repos/colddsam/Aether/releases/latest`

Use these real fields:

- `tag_name`
- `name`
- `published_at`
- `html_url`
- `body`
- `assets[].name`
- `assets[].browser_download_url`
- `assets[].size`
- `assets[].content_type`

Use a server-side fetch, static revalidation or a route handler so the public GitHub API is not needlessly called for every user interaction. Handle rate limits, network errors and missing releases.

### Release asset mapping

The release process describes expected asset names such as:

- `aether-linux-x86_64.tar.gz`
- `aether-windows-x86_64.zip`
- `aether-macos-universal.tar.gz`
- `aether-webgpu.tar.gz`
- `aether-android-arm64.tar.gz`

These are naming expectations from the release workflow, **not proof that each file is attached to the current release**. Check the live release `assets[]` array every time.

### Required download states

- **Available:** show the real asset name, formatted file size, target label and download URL.
- **Unavailable:** explain that there is no matching prebuilt package attached to this release. Provide “View release” and “Build from source” actions.
- **Loading:** show a skeleton or concise loading state.
- **Error/rate limited:** preserve the last known release only if it is cached and timestamped; otherwise show the GitHub releases link and source-build path.
- **Source archive:** label separately as “Source code” and never position it as an installer.

### Keep separate

Aether editor packages and Aether game export targets are separate concepts. The download page should tell visitors what they're downloading. The platform support page should explain where a game can be exported, including any target-specific caveats.

## Search and docs requirements

- Index only published docs content. Search results must navigate to a real page/heading.
- Code copy UI must copy the exact visible snippet.
- If content is copied from repository Markdown, preserve code and command syntax. Do not silently alter paths or flags.
- Do not claim an API reference exists unless generated docs or an actual reference is linked.

## Metadata and trust

- Use MIT license wording accurately.
- Mention third-party dependencies/assets may have their own licenses.
- Use a factual privacy statement based on the current terms/security documentation. Re-check the current terms before publishing.
- Clearly identify known limitations and platform requirements.
