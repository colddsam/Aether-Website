export const SITE_NAME = "Aether Engine";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "https://aether-engine.dev";

export const REPO_OWNER = "colddsam";
export const REPO_NAME = "Aether";
export const REPO_URL = `https://github.com/${REPO_OWNER}/${REPO_NAME}`;
export const REPO_ISSUES_URL = `${REPO_URL}/issues`;
export const REPO_RELEASES_URL = `${REPO_URL}/releases`;
export const REPO_SECURITY_ADVISORY_URL = `${REPO_URL}/security/advisories/new`;
export const REPO_ACTIONS_URL = `${REPO_URL}/actions/workflows/aether-ci.yml`;

export const GITHUB_LATEST_RELEASE_API = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/releases/latest`;
export const GITHUB_RELEASES_LIST_API = `https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/releases?per_page=15`;

export function repoBlobUrl(path: string, ref = "main"): string {
  const cleanPath = path.replace(/^\/+/, "");
  return `${REPO_URL}/blob/${ref}/${cleanPath}`;
}

export function repoTreeUrl(path: string, ref = "main"): string {
  const cleanPath = path.replace(/^\/+/, "");
  return `${REPO_URL}/tree/${ref}/${cleanPath}`;
}

export const ENGINE_BASELINE = {
  rustVersion: "1.95+",
  rustEdition: "2024",
  graphicsStack: "wgpu 30 + WGSL",
  uiStack: "egui 0.38 + egui_dock 0.23",
  ecsCrate: "hecs 0.11",
  scriptingStack: "Rhai 1.28 + Visual DAG",
  mcpCrate: "rmcp 3.17 (stdio & loopback HTTP)",
  license: "MIT",
  documentedRelease: "v0.1.0",
  documentedReleaseDate: "2026-12-29",
} as const;
