"use client";

import { useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Download,
  FileArchive,
  Terminal,
} from "lucide-react";
import type {
  ClassifiedAsset,
  EditorPlatformId,
  ParsedRelease,
} from "@/lib/releases";

interface PlatformMeta {
  id: EditorPlatformId;
  label: string;
  archLabel: string;
  expectedArchiveName: string;
  osPrereqNote: string;
  buildSnippet: string;
}

const PLATFORMS: PlatformMeta[] = [
  {
    id: "windows",
    label: "Windows",
    archLabel: "x86_64 (MSVC)",
    expectedArchiveName: "aether-windows-x86_64.zip",
    osPrereqNote:
      "Requires 64-bit Windows 10/11 with DirectX 12 or Vulkan driver. Source builds require Rust 1.95+ and Visual Studio C++ Build Tools.",
    buildSnippet: "cargo run --release -p aether_editor",
  },
  {
    id: "linux",
    label: "Linux",
    archLabel: "x86_64 (Wayland / X11)",
    expectedArchiveName: "aether-linux-x86_64.tar.gz",
    osPrereqNote:
      "Requires Vulkan driver and glibc 2.28+. Source builds require ALSA, udev, xkbcommon, X11/Wayland, and Vulkan -dev packages.",
    buildSnippet:
      "sudo apt-get install -y libasound2-dev libudev-dev pkg-config libxkbcommon-dev libwayland-dev libx11-dev libvulkan-dev && cargo run --release -p aether_editor",
  },
  {
    id: "macos",
    label: "macOS",
    archLabel: "Universal (Apple Silicon + Intel)",
    expectedArchiveName: "aether-macos-universal.tar.gz",
    osPrereqNote:
      "Uses Metal backend via wgpu 30. Note: macOS Universal and iOS export pipelines have not yet been verified on physical Apple hardware in v0.1.0.",
    buildSnippet: "xcode-select --install && cargo run --release -p aether_editor",
  },
];

interface PlatformDownloadSelectorProps {
  release: ParsedRelease | null;
  releasesPageUrl: string;
}

export function PlatformDownloadSelector({
  release,
  releasesPageUrl,
}: PlatformDownloadSelectorProps) {
  const [selectedPlatform, setSelectedPlatform] =
    useState<EditorPlatformId>("windows");

  const activeMeta =
    PLATFORMS.find((p) => p.id === selectedPlatform) ?? PLATFORMS[0];
  const matchedAssets: ClassifiedAsset[] = release
    ? release.editorMatches[selectedPlatform]
    : [];

  function handleTabKeyDown(e: React.KeyboardEvent, index: number) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setSelectedPlatform(PLATFORMS[(index + 1) % PLATFORMS.length].id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setSelectedPlatform(
        PLATFORMS[(index - 1 + PLATFORMS.length) % PLATFORMS.length].id
      );
    }
  }

  return (
    <div className="overflow-hidden rounded-md border border-line-strong bg-surface">
      {/* OS Tabs */}
      <div
        role="tablist"
        aria-label="Select desktop operating system for Aether Editor"
        className="grid grid-cols-3 border-b border-line bg-canvas"
      >
        {PLATFORMS.map((platform, idx) => {
          const isSelected = platform.id === selectedPlatform;
          const count = release
            ? release.editorMatches[platform.id].length
            : 0;
          return (
            <button
              key={platform.id}
              type="button"
              role="tab"
              id={`dl-tab-${platform.id}`}
              aria-selected={isSelected}
              aria-controls={`dl-panel-${platform.id}`}
              tabIndex={isSelected ? 0 : -1}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              onClick={() => setSelectedPlatform(platform.id)}
              className={`border-r border-line px-4 py-3.5 text-left transition-colors last:border-r-0 ${
                isSelected
                  ? "border-b-2 border-b-accent bg-surface text-ink"
                  : "text-ink-secondary hover:bg-surface/60 hover:text-ink"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="text-sm font-semibold">{platform.label}</span>
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                    count > 0
                      ? "bg-emerald/15 text-emerald"
                      : "bg-raised text-ink-muted"
                  }`}
                >
                  {count > 0 ? `${count} binary` : "Source build"}
                </span>
              </div>
              <div className="mt-0.5 font-mono text-[11px] text-ink-muted">
                {platform.archLabel}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Platform Panel */}
      <div
        role="tabpanel"
        id={`dl-panel-${activeMeta.id}`}
        aria-labelledby={`dl-tab-${activeMeta.id}`}
        className="p-6"
      >
        {matchedAssets.length > 0 ? (
          <div className="space-y-4">
            {matchedAssets.map((asset) => (
              <div
                key={asset.downloadUrl}
                className="flex flex-col justify-between gap-4 rounded-md border border-accent/40 bg-canvas p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-ink">
                      {asset.name}
                    </span>
                    <span className="rounded border border-line bg-surface px-2 py-0.5 font-mono text-xs text-accent">
                      {asset.formattedSize}
                    </span>
                    {asset.architecture ? (
                      <span className="font-mono text-xs text-ink-muted">
                        {asset.architecture}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-ink-secondary">
                    {asset.contentsNote}
                  </p>
                </div>

                <a
                  href={asset.downloadUrl}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded bg-accent px-4 py-2.5 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-strong"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download for {activeMeta.label}</span>
                </a>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-md border border-line bg-canvas p-5">
            <div className="flex items-start gap-3">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-amber"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-ink">
                    No prebuilt {activeMeta.label} binary package attached to{" "}
                    {release ? release.tagName : "the current release"}
                  </h3>
                  <span
                    aria-disabled="true"
                    className="inline-flex cursor-not-allowed items-center gap-1.5 rounded border border-line bg-surface px-3 py-1 font-mono text-[11px] text-ink-muted"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Prebuilt binary unavailable</span>
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                  The live GitHub Releases API currently lists{" "}
                  <code className="font-mono text-ink">
                    {release ? release.assets.length : 0}
                  </code>{" "}
                  attached binary assets for{" "}
                  <code className="font-mono text-ink">
                    {release ? release.tagName : "latest"}
                  </code>{" "}
                  (expected workflow artifact name:{" "}
                  <code className="font-mono text-ink">
                    {activeMeta.expectedArchiveName}
                  </code>
                  ). Rather than linking to an unverified URL or mislabeling a
                  source archive as an installer, build{" "}
                  <code className="font-mono text-ink">aether_editor</code>{" "}
                  directly from source with Rust 1.95+.
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <a
                    href="#build-from-source"
                    className="inline-flex items-center gap-1.5 rounded bg-accent px-3.5 py-2 text-xs font-semibold text-accent-ink hover:bg-accent-strong"
                  >
                    <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Build from Source ({activeMeta.label})</span>
                  </a>
                  <a
                    href={release?.htmlUrl ?? releasesPageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded border border-line-strong bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:bg-raised"
                  >
                    <span>View Release on GitHub</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Host OS notes */}
        <div className="mt-4 rounded border border-line-subtle bg-canvas px-4 py-3 text-xs text-ink-secondary">
          <strong className="font-medium text-ink">
            {activeMeta.label} requirements:
          </strong>{" "}
          {activeMeta.osPrereqNote}
        </div>

        {/* Strictly Separated Source Code Archives */}
        {release && release.sourceArchives.length > 0 ? (
          <div className="mt-5 border-t border-line-subtle pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono text-xs text-ink-muted">
                <FileArchive className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>Tagged Source Code Archives (Requires Rust 1.95+ to compile)</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {release.sourceArchives.map((archive) => (
                  <a
                    key={archive.format}
                    href={archive.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded border border-line bg-canvas px-3 py-1.5 font-mono text-xs text-ink-secondary transition-colors hover:border-line-strong hover:bg-raised hover:text-ink"
                  >
                    <span>{archive.label}</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
