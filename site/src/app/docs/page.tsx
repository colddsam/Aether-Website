import type { Metadata } from "next";
import Link from "next/link";
import { Compass, Layers, Terminal } from "lucide-react";
import { DocsInlineSearch } from "@/components/DocsInlineSearch";
import { SourceBadgeLink } from "@/components/SourceBadgeLink";
import { getDocsGroupedByCategory } from "@/data/docs";

export const metadata: Metadata = {
  title: "Documentation",
  description:
    "Practical technical documentation for Aether Engine: toolchain requirements, native and WebGPU editor setup, 3D Studio, tiered wgpu rendering, Rhai scripting, 7-target exports, VM testing, and local MCP tools.",
};

const START_PATHS = [
  {
    step: "Start Here · 01",
    title: "Install & Launch Aether",
    description:
      "Verify Rust 1.95+, install Linux headers if needed, and launch the native desktop or WebGPU editor.",
    href: "/docs/getting-started/install-and-run",
    icon: Terminal,
  },
  {
    step: "Start Here · 02",
    title: "Run Coin Hunt & Hot-Reload Rhai",
    description:
      "Open examples/coin_hunt.aether, step Play-in-Editor, toggle collider debug lines, and edit scripts live.",
    href: "/docs/getting-started/first-scene",
    icon: Compass,
  },
  {
    step: "Start Here · 03",
    title: "Export & Soak-Test Builds",
    description:
      "Cook .aetherpak bundles, target 7 platforms, and measure FPS/P99 across virtual devices.",
    href: "/docs/build/exporting-games",
    icon: Layers,
  },
] as const;

export default function DocsHomePage() {
  const groups = getDocsGroupedByCategory();

  return (
    <div className="space-y-10">
      {/* Intro & Live Inline Search */}
      <div className="rounded-md border border-line bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-xs text-accent">
            Aether Engine Manual · v0.1.0
          </span>
          <span className="font-mono text-xs text-ink-muted">
            Verified against reference repository specs
          </span>
        </div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          Aether Engine Documentation
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-secondary">
          Guides, architectural invariants, keyboard maps, Rhai APIs, and exact
          CLI references for building, testing, and exporting games with Aether.
        </p>

        <div className="mt-5">
          <DocsInlineSearch />
        </div>
      </div>

      {/* Start Here Pathways */}
      <div>
        <h2 className="font-mono text-xs font-semibold text-ink-muted">
          Recommended Starting Pathways
        </h2>
        <div className="mt-3 grid gap-4 md:grid-cols-3">
          {START_PATHS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col justify-between rounded-md border border-line bg-surface p-5 transition-colors hover:border-accent/60 hover:bg-raised"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-accent">
                      {item.step}
                    </span>
                    <Icon
                      className="h-4 w-4 text-ink-muted group-hover:text-accent"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-2.5 text-sm font-semibold text-ink group-hover:text-accent">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                    {item.description}
                  </p>
                </div>
                <span className="mt-4 font-mono text-[11px] text-ink-muted group-hover:text-ink">
                  Open chapter
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Full Chapter Directory by Track */}
      <div className="space-y-8">
        {groups.map((group) => (
          <section key={group.category}>
            <h2 className="border-b border-line pb-2 text-base font-semibold text-ink">
              {group.category}
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {group.pages.map((page) => (
                <Link
                  key={page.slugPath}
                  href={`/docs/${page.slugPath}`}
                  className="group rounded-md border border-line bg-surface p-4 transition-colors hover:border-line-strong hover:bg-raised"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-ink group-hover:text-accent">
                      {page.title}
                    </h3>
                    <span className="shrink-0 font-mono text-[11px] text-ink-muted">
                      {page.readingMinutes} min
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                    {page.summary}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Canonical Source Specs */}
      <div className="rounded-md border border-line bg-surface p-5">
        <h2 className="font-mono text-xs font-semibold text-ink">
          Canonical Repository Specifications
        </h2>
        <p className="mt-1 text-xs text-ink-secondary">
          Every guide in this manual is cross-checked against these source
          files in <code className="font-mono text-ink">colddsam/Aether</code>:
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <SourceBadgeLink label="README.md" path="README.md" />
          <SourceBadgeLink label="ARCHITECTURE.md" path="ARCHITECTURE.md" />
          <SourceBadgeLink label="DCC_SPEC.md" path="DCC_SPEC.md" />
          <SourceBadgeLink label="RENDER_SPEC.md" path="RENDER_SPEC.md" />
          <SourceBadgeLink label="SIMULATION_SPEC.md" path="SIMULATION_SPEC.md" />
          <SourceBadgeLink
            label="DEPLOY_AND_VM_SPEC.md"
            path="DEPLOY_AND_VM_SPEC.md"
          />
          <SourceBadgeLink
            label="AGENT_FIRST_SPEC.md"
            path="AGENT_FIRST_SPEC.md"
          />
          <SourceBadgeLink label="RELEASE.md" path="RELEASE.md" />
          <SourceBadgeLink label="SECURITY.md" path="SECURITY.md" />
        </div>
      </div>
    </div>
  );
}
