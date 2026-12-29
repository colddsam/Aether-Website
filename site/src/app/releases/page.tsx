import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Download,
  FileArchive,
  Tag,
} from "lucide-react";
import { SourceBadgeLink } from "@/components/SourceBadgeLink";
import { KNOWN_LIMITATIONS_V010 } from "@/data/engine-facts";
import { REPO_RELEASES_URL } from "@/lib/constants";
import { getAllReleases } from "@/lib/releases";

export const metadata: Metadata = {
  title: "Releases & Changelog",
  description:
    "Official Aether Engine release history, attached artifacts, highlights, and disclosed platform limitations queried from GitHub Releases.",
};

export default async function ReleasesPage() {
  const listResult = await getAllReleases();
  const releases = listResult.releases;

  return (
    <div>
      <section className="border-b border-line-subtle bg-workstation-grid">
        <div className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs text-accent">
                Semantic Versioning · Release Ledger
              </p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                Releases & Changelog
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-secondary">
                Live release history fetched from{" "}
                <code className="font-mono text-ink">
                  github.com/colddsam/Aether/releases
                </code>
                , including verified attached assets, milestone highlights, and
                known limitations.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <SourceBadgeLink label="RELEASE.md" path="RELEASE.md" />
              <a
                href={REPO_RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded border border-line-strong bg-surface px-3.5 py-1.5 text-xs font-medium text-ink hover:bg-raised"
              >
                <span>GitHub Releases</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {listResult.status !== "ok" && listResult.errorMessage ? (
            <div
              role="status"
              className="mt-6 rounded-md border border-amber/40 bg-amber-dim px-4 py-3 text-xs text-ink-secondary"
            >
              <strong className="font-medium text-amber">
                Release feed status ({listResult.status}):
              </strong>{" "}
              {listResult.errorMessage}
            </div>
          ) : null}
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6">
        {releases.length === 0 ? (
          <div className="rounded-md border border-line bg-surface p-8">
            <h2 className="text-lg font-semibold text-ink">
              Live GitHub release feed unavailable
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-ink-secondary">
              The site could not retrieve the live release list from the GitHub
              API right now. You can inspect all tagged releases directly on
              GitHub or read the repository&apos;s <code className="font-mono text-ink">RELEASE.md</code>{" "}
              ledger (latest documented release: <strong>v0.1.0</strong>,
              2026-12-29).
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href={REPO_RELEASES_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded bg-accent px-4 py-2 text-xs font-semibold text-accent-ink hover:bg-accent-strong"
              >
                <span>Open GitHub Releases</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <Link
                href="/download"
                className="inline-flex items-center gap-1.5 rounded border border-line bg-raised px-4 py-2 text-xs font-medium text-ink"
              >
                <span>Build from Source Guide</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-10">
            {releases.map((rel, index) => (
              <article
                key={rel.tagName}
                id={rel.tagName}
                className="overflow-hidden rounded-md border border-line-strong bg-surface"
              >
                {/* Release Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line bg-canvas px-6 py-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded bg-accent-dim px-2.5 py-1 font-mono text-xs font-semibold text-accent">
                      <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{rel.tagName}</span>
                    </span>
                    <h2 className="text-lg font-semibold text-ink">
                      {rel.title}
                    </h2>
                    {index === 0 && !rel.isPrerelease ? (
                      <span className="rounded border border-emerald/40 bg-emerald/10 px-2 py-0.5 font-mono text-[11px] text-emerald">
                        Latest
                      </span>
                    ) : null}
                    {rel.isPrerelease ? (
                      <span className="rounded border border-amber/40 bg-amber-dim px-2 py-0.5 font-mono text-[11px] text-amber">
                        Pre-release
                      </span>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-4 font-mono text-xs text-ink-muted">
                    <time dateTime={rel.publishedAt ?? undefined}>
                      {rel.formattedDate}
                    </time>
                    <a
                      href={rel.htmlUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-accent hover:underline"
                    >
                      <span>View on GitHub</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                <div className="grid gap-8 p-6 lg:grid-cols-12">
                  {/* Highlights & Limitations */}
                  <div className="space-y-6 lg:col-span-7">
                    {rel.highlights.length > 0 ? (
                      <div>
                        <h3 className="font-mono text-xs font-semibold text-ink">
                          Release Highlights
                        </h3>
                        <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink-secondary">
                          {rel.highlights.map((h) => (
                            <li key={h} className="flex gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : rel.body ? (
                      <div>
                        <h3 className="font-mono text-xs font-semibold text-ink">
                          Release Notes
                        </h3>
                        <pre className="mt-3 whitespace-pre-wrap rounded border border-line bg-canvas p-4 font-mono text-xs leading-relaxed text-ink-secondary">
                          {rel.body}
                        </pre>
                      </div>
                    ) : null}

                    {/* Known Limitations */}
                    <div className="rounded-md border border-amber/35 bg-amber-dim p-4">
                      <div className="flex items-center gap-2 font-mono text-xs font-semibold text-amber">
                        <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                        <span>Known Limitations ({rel.tagName})</span>
                      </div>
                      <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-ink-secondary">
                        {(rel.knownLimitations.length > 0
                          ? rel.knownLimitations
                          : KNOWN_LIMITATIONS_V010.map((k) => k.summary)
                        ).map((lim) => (
                          <li key={lim}>• {lim}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Attached Assets & Source Archives */}
                  <div className="space-y-5 lg:col-span-5">
                    <div className="rounded-md border border-line bg-canvas p-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-mono text-xs font-semibold text-ink">
                          Attached Release Binaries ({rel.assets.length})
                        </h3>
                        <Link
                          href="/download"
                          className="font-mono text-[11px] text-accent hover:underline"
                        >
                          Download page
                        </Link>
                      </div>

                      {rel.assets.length > 0 ? (
                        <ul className="mt-3 divide-y divide-line-subtle">
                          {rel.assets.map((asset) => (
                            <li
                              key={asset.downloadUrl}
                              className="flex items-center justify-between gap-2 py-2.5 text-xs"
                            >
                              <div className="min-w-0">
                                <div className="truncate font-mono text-ink">
                                  {asset.name}
                                </div>
                                <div className="font-mono text-[11px] text-ink-muted">
                                  {asset.label} · {asset.formattedSize}
                                </div>
                              </div>
                              <a
                                href={asset.downloadUrl}
                                className="inline-flex shrink-0 items-center gap-1 rounded bg-accent px-2.5 py-1 font-mono text-[11px] font-semibold text-accent-ink hover:bg-accent-strong"
                              >
                                <Download
                                  className="h-3 w-3"
                                  aria-hidden="true"
                                />
                                <span>Download</span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="mt-3 rounded border border-line-subtle bg-surface p-3 text-xs text-ink-secondary">
                          No prebuilt binary archives are currently attached to{" "}
                          <code className="font-mono text-ink">
                            {rel.tagName}
                          </code>
                          . Use{" "}
                          <Link
                            href="/download#build-from-source"
                            className="text-accent underline-offset-4 hover:underline"
                          >
                            Build from Source
                          </Link>{" "}
                          with Rust 1.95+.
                        </div>
                      )}
                    </div>

                    <div className="rounded-md border border-line bg-canvas p-4">
                      <div className="flex items-center gap-2 font-mono text-xs font-semibold text-ink">
                        <FileArchive
                          className="h-3.5 w-3.5 text-accent"
                          aria-hidden="true"
                        />
                        <span>Source Code Archives</span>
                      </div>
                      <p className="mt-1 text-[11px] text-ink-muted">
                        Tagged repository source snapshots (not prebuilt
                        installers):
                      </p>
                      <div className="mt-3 flex flex-col gap-2">
                        {rel.sourceArchives.map((src) => (
                          <a
                            key={src.format}
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between rounded border border-line bg-surface px-3 py-2 font-mono text-xs text-ink-secondary hover:border-line-strong hover:text-ink"
                          >
                            <span>{src.label}</span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
