import {
  GITHUB_LATEST_RELEASE_API,
  GITHUB_RELEASES_LIST_API,
  REPO_RELEASES_URL,
  REPO_URL,
} from "./constants";

export type EditorPlatformId = "windows" | "linux" | "macos";

export interface GitHubReleaseAssetRaw {
  id?: number;
  name: string;
  size: number;
  content_type?: string;
  browser_download_url: string;
  updated_at?: string;
}

export interface GitHubReleaseRaw {
  id?: number;
  tag_name: string;
  name: string | null;
  published_at: string | null;
  created_at?: string | null;
  html_url: string;
  body: string | null;
  draft?: boolean;
  prerelease?: boolean;
  tarball_url?: string | null;
  zipball_url?: string | null;
  assets?: GitHubReleaseAssetRaw[];
}

export type AssetCategory =
  | "editor-bundle"
  | "runtime-bundle"
  | "checksum"
  | "other";

export interface ClassifiedAsset {
  name: string;
  size: number;
  formattedSize: string;
  contentType: string;
  downloadUrl: string;
  category: AssetCategory;
  platform: EditorPlatformId | null;
  architecture: string | null;
  label: string;
  contentsNote: string;
}

export interface SourceArchiveLink {
  format: "zip" | "tar.gz";
  label: string;
  url: string;
}

export interface ParsedRelease {
  tagName: string;
  title: string;
  publishedAt: string | null;
  formattedDate: string;
  htmlUrl: string;
  body: string;
  isPrerelease: boolean;
  assets: ClassifiedAsset[];
  editorMatches: Record<EditorPlatformId, ClassifiedAsset[]>;
  runtimeBundles: ClassifiedAsset[];
  checksumAssets: ClassifiedAsset[];
  sourceArchives: SourceArchiveLink[];
  highlights: string[];
  knownLimitations: string[];
}

export type ReleaseFetchStatus =
  | "ok"
  | "stale_cache"
  | "rate_limited"
  | "not_found"
  | "error";

export interface ReleaseResult {
  status: ReleaseFetchStatus;
  release: ParsedRelease | null;
  cachedAt: string | null;
  errorMessage: string | null;
  releasesPageUrl: string;
}

export interface ReleasesListResult {
  status: ReleaseFetchStatus;
  releases: ParsedRelease[];
  cachedAt: string | null;
  errorMessage: string | null;
  releasesPageUrl: string;
}

const CHECKSUM_PATTERN = /\.(sha256|sha512|md5|sig|asc)$|^checksums/i;
const ARCHIVE_OR_BINARY_PATTERN =
  /\.(zip|tar\.gz|tgz|tar\.xz|exe|msi|dmg|appimage|deb|rpm)$/i;

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "Unknown size";
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  const precision = unitIndex >= 2 ? 1 : 0;
  return `${value.toFixed(precision)} ${units[unitIndex]}`;
}

export function formatReleaseDate(iso: string | null | undefined): string {
  if (!iso) return "Unpublished";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function detectArchitecture(lowerName: string): string | null {
  if (lowerName.includes("universal")) return "Universal (arm64 + x86_64)";
  if (
    lowerName.includes("x86_64") ||
    lowerName.includes("x64") ||
    lowerName.includes("amd64")
  ) {
    return "x86_64";
  }
  if (lowerName.includes("aarch64") || lowerName.includes("arm64")) {
    return "ARM64";
  }
  return null;
}

export function classifyReleaseAsset(
  raw: GitHubReleaseAssetRaw
): ClassifiedAsset {
  const name = raw.name.trim();
  const lower = name.toLowerCase();
  const contentType = raw.content_type || "application/octet-stream";
  const formattedSize = formatBytes(raw.size);
  const architecture = detectArchitecture(lower);

  if (CHECKSUM_PATTERN.test(lower)) {
    return {
      name,
      size: raw.size,
      formattedSize,
      contentType,
      downloadUrl: raw.browser_download_url,
      category: "checksum",
      platform: null,
      architecture: null,
      label: "Checksum / Signature",
      contentsNote: "Verification digest for release artifacts",
    };
  }

  // Never classify WebGPU runtime bundles or Android JNI .so archives as desktop editor installers
  if (
    lower.includes("webgpu") ||
    lower.includes("wasm") ||
    lower.includes("web-")
  ) {
    return {
      name,
      size: raw.size,
      formattedSize,
      contentType,
      downloadUrl: raw.browser_download_url,
      category: "runtime-bundle",
      platform: null,
      architecture: "wasm32",
      label: "WebGPU Runtime Bundle",
      contentsNote: "Compiled wasm32 runtime package (aether_runtime), not the desktop editor",
    };
  }

  if (lower.includes("android") || lower.endsWith(".apk") || lower.endsWith(".aab")) {
    return {
      name,
      size: raw.size,
      formattedSize,
      contentType,
      downloadUrl: raw.browser_download_url,
      category: "runtime-bundle",
      platform: null,
      architecture: architecture ?? "arm64-v8a",
      label: "Android Runtime Libraries",
      contentsNote: "16 KB page-aligned native runtime libraries (aether_runtime), not an editor installer",
    };
  }

  if (ARCHIVE_OR_BINARY_PATTERN.test(lower)) {
    if (lower.includes("windows") || lower.includes("win64") || lower.includes("pc-windows")) {
      return {
        name,
        size: raw.size,
        formattedSize,
        contentType,
        downloadUrl: raw.browser_download_url,
        category: "editor-bundle",
        platform: "windows",
        architecture: architecture ?? "x86_64",
        label: `Windows ${architecture ?? "x86_64"}`,
        contentsNote: "Includes aether_editor.exe, aether_runtime.exe, and aether_cli.exe",
      };
    }

    if (
      lower.includes("macos") ||
      lower.includes("darwin") ||
      lower.includes("apple") ||
      lower.includes("osx")
    ) {
      return {
        name,
        size: raw.size,
        formattedSize,
        contentType,
        downloadUrl: raw.browser_download_url,
        category: "editor-bundle",
        platform: "macos",
        architecture: architecture ?? "Universal",
        label: `macOS ${architecture ?? "Universal"}`,
        contentsNote: "Includes aether_editor, aether_runtime, and aether_cli binaries",
      };
    }

    if (lower.includes("linux")) {
      return {
        name,
        size: raw.size,
        formattedSize,
        contentType,
        downloadUrl: raw.browser_download_url,
        category: "editor-bundle",
        platform: "linux",
        architecture: architecture ?? "x86_64",
        label: `Linux ${architecture ?? "x86_64"}`,
        contentsNote: "Includes aether_editor, aether_runtime, and aether_cli binaries",
      };
    }
  }

  return {
    name,
    size: raw.size,
    formattedSize,
    contentType,
    downloadUrl: raw.browser_download_url,
    category: "other",
    platform: null,
    architecture,
    label: "Release Artifact",
    contentsNote: "Attached GitHub release file",
  };
}

export function extractMarkdownBullets(
  markdown: string,
  sectionHeading: string
): string[] {
  if (!markdown) return [];
  const escaped = sectionHeading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const headingRegex = new RegExp(`^###\\s+${escaped}\\s*$`, "im");
  const match = headingRegex.exec(markdown);
  if (!match) return [];

  const afterHeading = markdown.slice(match.index + match[0].length);
  const nextSectionMatch = /^#{1,3}\s+|^---+\s*$/m.exec(afterHeading);
  const block = nextSectionMatch
    ? afterHeading.slice(0, nextSectionMatch.index)
    : afterHeading;

  const items: string[] = [];
  let current = "";
  for (const rawLine of block.split(/\r?\n/)) {
    const topBullet = /^-\s+(.+)$/.exec(rawLine);
    const indentedContinuation = /^\s{2,}(?!-\s)(.+)$/.exec(rawLine);
    if (topBullet) {
      if (current) items.push(cleanInlineMarkdown(current));
      current = topBullet[1].trim();
    } else if (indentedContinuation && current) {
      current += ` ${indentedContinuation[1].trim()}`;
    }
  }
  if (current) items.push(cleanInlineMarkdown(current));
  return items;
}

function cleanInlineMarkdown(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildSourceArchiveLinks(tagName: string): SourceArchiveLink[] {
  const cleanTag = encodeURIComponent(tagName);
  return [
    {
      format: "zip",
      label: `Source code (.zip) — ${tagName}`,
      url: `${REPO_URL}/archive/refs/tags/${cleanTag}.zip`,
    },
    {
      format: "tar.gz",
      label: `Source code (.tar.gz) — ${tagName}`,
      url: `${REPO_URL}/archive/refs/tags/${cleanTag}.tar.gz`,
    },
  ];
}

export function parseGitHubRelease(raw: GitHubReleaseRaw): ParsedRelease {
  const rawAssets = Array.isArray(raw.assets) ? raw.assets : [];
  const classified = rawAssets
    .filter(
      (a) =>
        Boolean(a?.name) &&
        typeof a.browser_download_url === "string" &&
        a.browser_download_url.startsWith("https://")
    )
    .map(classifyReleaseAsset);

  const editorMatches: Record<EditorPlatformId, ClassifiedAsset[]> = {
    windows: [],
    linux: [],
    macos: [],
  };

  for (const asset of classified) {
    if (asset.category === "editor-bundle" && asset.platform) {
      editorMatches[asset.platform].push(asset);
    }
  }

  const body = raw.body ?? "";
  const tagName = raw.tag_name;

  return {
    tagName,
    title: raw.name?.trim() || `Aether Engine ${tagName}`,
    publishedAt: raw.published_at ?? raw.created_at ?? null,
    formattedDate: formatReleaseDate(raw.published_at ?? raw.created_at),
    htmlUrl: raw.html_url || `${REPO_RELEASES_URL}/tag/${encodeURIComponent(tagName)}`,
    body,
    isPrerelease: Boolean(raw.prerelease),
    assets: classified,
    editorMatches,
    runtimeBundles: classified.filter((a) => a.category === "runtime-bundle"),
    checksumAssets: classified.filter((a) => a.category === "checksum"),
    sourceArchives: buildSourceArchiveLinks(tagName),
    highlights: extractMarkdownBullets(body, "Highlights"),
    knownLimitations: extractMarkdownBullets(body, "Known Limitations"),
  };
}

let cachedLatest: { release: ParsedRelease; cachedAt: string } | null = null;
let cachedList: { releases: ParsedRelease[]; cachedAt: string } | null = null;

function githubHeaders(): HeadersInit {
  return {
    Accept: "application/vnd.github+json",
    "User-Agent": "aether-engine-website/0.1.0",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

function isRateLimited(res: Response): boolean {
  return (
    res.status === 429 ||
    (res.status === 403 && res.headers.get("x-ratelimit-remaining") === "0")
  );
}

export async function getLatestRelease(
  customFetch: typeof fetch = fetch
): Promise<ReleaseResult> {
  try {
    const res = await customFetch(GITHUB_LATEST_RELEASE_API, {
      headers: githubHeaders(),
      next: { revalidate: 900 },
    });

    if (res.status === 404) {
      return {
        status: "not_found",
        release: null,
        cachedAt: null,
        errorMessage: "No published GitHub release was returned by the repository.",
        releasesPageUrl: REPO_RELEASES_URL,
      };
    }

    if (isRateLimited(res)) {
      if (cachedLatest) {
        return {
          status: "stale_cache",
          release: cachedLatest.release,
          cachedAt: cachedLatest.cachedAt,
          errorMessage:
            "GitHub API rate limit reached; showing last verified release snapshot.",
          releasesPageUrl: REPO_RELEASES_URL,
        };
      }
      return {
        status: "rate_limited",
        release: null,
        cachedAt: null,
        errorMessage:
          "GitHub API unauthenticated rate limit reached. Open the GitHub Releases page directly or build from source.",
        releasesPageUrl: REPO_RELEASES_URL,
      };
    }

    if (!res.ok) {
      throw new Error(`GitHub Releases API returned HTTP ${res.status}`);
    }

    const raw = (await res.json()) as GitHubReleaseRaw;
    if (!raw?.tag_name) {
      throw new Error("GitHub Releases response is missing tag_name");
    }

    const parsed = parseGitHubRelease(raw);
    const nowIso = new Date().toISOString();
    cachedLatest = { release: parsed, cachedAt: nowIso };

    return {
      status: "ok",
      release: parsed,
      cachedAt: nowIso,
      errorMessage: null,
      releasesPageUrl: REPO_RELEASES_URL,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to reach GitHub Releases API";
    if (cachedLatest) {
      return {
        status: "stale_cache",
        release: cachedLatest.release,
        cachedAt: cachedLatest.cachedAt,
        errorMessage: `${message}. Showing last cached release snapshot.`,
        releasesPageUrl: REPO_RELEASES_URL,
      };
    }
    return {
      status: "error",
      release: null,
      cachedAt: null,
      errorMessage: message,
      releasesPageUrl: REPO_RELEASES_URL,
    };
  }
}

export async function getAllReleases(
  customFetch: typeof fetch = fetch
): Promise<ReleasesListResult> {
  try {
    const res = await customFetch(GITHUB_RELEASES_LIST_API, {
      headers: githubHeaders(),
      next: { revalidate: 900 },
    });

    if (isRateLimited(res)) {
      if (cachedList) {
        return {
          status: "stale_cache",
          releases: cachedList.releases,
          cachedAt: cachedList.cachedAt,
          errorMessage:
            "GitHub API rate limit reached; showing cached release history.",
          releasesPageUrl: REPO_RELEASES_URL,
        };
      }
      return {
        status: "rate_limited",
        releases: [],
        cachedAt: null,
        errorMessage:
          "GitHub API rate limit reached. View the full release feed directly on GitHub.",
        releasesPageUrl: REPO_RELEASES_URL,
      };
    }

    if (!res.ok) {
      throw new Error(`GitHub Releases API returned HTTP ${res.status}`);
    }

    const rawList = (await res.json()) as GitHubReleaseRaw[];
    const published = (Array.isArray(rawList) ? rawList : [])
      .filter((r) => Boolean(r?.tag_name) && !r.draft)
      .map(parseGitHubRelease);

    const nowIso = new Date().toISOString();
    cachedList = { releases: published, cachedAt: nowIso };

    if (published.length === 0) {
      return {
        status: "not_found",
        releases: [],
        cachedAt: nowIso,
        errorMessage: "No public releases have been published yet.",
        releasesPageUrl: REPO_RELEASES_URL,
      };
    }

    return {
      status: "ok",
      releases: published,
      cachedAt: nowIso,
      errorMessage: null,
      releasesPageUrl: REPO_RELEASES_URL,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to load GitHub release history";
    if (cachedList) {
      return {
        status: "stale_cache",
        releases: cachedList.releases,
        cachedAt: cachedList.cachedAt,
        errorMessage: `${message}. Showing cached release history.`,
        releasesPageUrl: REPO_RELEASES_URL,
      };
    }
    return {
      status: "error",
      releases: [],
      cachedAt: null,
      errorMessage: message,
      releasesPageUrl: REPO_RELEASES_URL,
    };
  }
}

export function resetReleaseMemoryCacheForTests(): void {
  cachedLatest = null;
  cachedList = null;
}
