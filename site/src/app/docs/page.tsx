import type { Metadata } from "next";
import Link from "next/link";
import { Compass, Layers, Terminal, Workflow } from "lucide-react";
import { DocsInlineSearch } from "@/components/DocsInlineSearch";
import { SourceBadgeLink } from "@/components/SourceBadgeLink";
import { getDocsGroupedByCategory } from "@/data/docs";
import { WORKFLOW_BLUEPRINTS } from "@/data/workflows";

export const metadata: Metadata = {
  title: "Documentation",
  description:
    "Interactive technical manual for Aether Engine: toolchain advisor, native and WebGPU editor setup, 3D Studio keymap explorer, tiered wgpu rendering, Rhai playground, CLI builder, VM testing, and 17-tool MCP inspector.",
};

const START_PATHS = [
  {
    title: "Install & Launch Aether",
    description:
      "Check Rust 1.95+ prerequisites and start the native desktop or WebGPU browser editor.",
    href: "/docs/getting-started/install-and-run",
    icon: Terminal,
  },
  {
    title: "Run Coin Hunt & Hot-Reload Rhai",
    description:
      "Open examples/coin_hunt.aether, step Play-in-Editor ticks, and hot-reload scripts live.",
    href: "/docs/getting-started/first-scene",
    icon: Compass,
  },
  {
    title: "Export & Soak-Test Builds",
    description:
      "Compose `aether build` and `aether test` commands across 7 export targets and 5 VM profiles.",
    href: "/docs/reference/cli",
    icon: Layers,
  },
] as const;

export default function DocsHomePage() {
  const groups = getDocsGroupedByCategory();

  return (
    <div className="space-y-12">
      {/* Header & Instant Search */}
      <div className="border-b border-line pb-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="text-3xl font-semibold tracking-tight text-ink">
              Aether Engine Documentation
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
              Interactive guides, architectural invariants, modal keymaps, Rhai
              APIs, and exact CLI builders verified against the{" "}
              <code className="font-mono text-xs text-ink">v0.1.0</code> Cargo
              workspace.
            </p>
          </div>
          <Link
            href="/workflows"
            className="inline-flex items-center gap-2 rounded border border-accent/50 bg-accent-dim px-3.5 py-2 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-ink"
          >
            <Workflow className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Visual Workflow Studio</span>
          </Link>
        </div>

        <div className="mt-6">
          <DocsInlineSearch />
        </div>
      </div>

      {/* Starting Pathways */}
      <section>
        <h2 className="text-lg font-semibold text-ink">Start Here</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-3">
          {START_PATHS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col justify-between rounded-lg border border-line bg-surface p-5 transition-colors hover:border-accent/60 hover:bg-raised"
              >
                <div>
                  <Icon
                    className="h-4 w-4 text-accent"
                    aria-hidden="true"
                  />
                  <h3 className="mt-3 text-sm font-semibold text-ink group-hover:text-accent">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                    {item.description}
                  </p>
                </div>
                <span className="mt-4 font-mono text-[11px] text-accent">
                  Open guide
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Interactive Node Workflow Blueprints Strip */}
      <section className="rounded-lg border border-line bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-ink">
              Interactive Architecture Blueprints
            </h2>
            <p className="mt-0.5 text-xs text-ink-secondary">
              Prefer visual data-flow diagrams? Open any subsystem as a
              step-by-step node workflow:
            </p>
          </div>
          <Link
            href="/workflows"
            className="font-mono text-xs text-accent underline-offset-4 hover:underline"
          >
            Open full canvas
          </Link>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {WORKFLOW_BLUEPRINTS.map((bp) => (
            <Link
              key={bp.id}
              href={`/workflows?preset=${bp.id}`}
              className="inline-flex items-center gap-1.5 rounded border border-line bg-canvas px-3 py-1.5 font-mono text-xs text-ink-secondary transition-colors hover:border-accent/50 hover:text-ink"
            >
              <Workflow className="h-3 w-3 text-accent" aria-hidden="true" />
              <span>{bp.shortLabel}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Full Chapter Directory */}
      <div className="space-y-8">
        {groups.map((group) => (
          <section key={group.category}>
            <h2 className="border-b border-line pb-2 text-base font-semibold text-ink">
              {group.category}
            </h2>
            <div className="divide-y divide-line-subtle">
              {group.pages.map((page) => (
                <Link
                  key={page.slugPath}
                  href={`/docs/${page.slugPath}`}
                  className="group flex flex-col justify-between gap-2 py-3.5 transition-colors hover:bg-surface/60 sm:flex-row sm:items-baseline sm:px-2"
                >
                  <div>
                    <h3 className="text-sm font-semibold text-ink group-hover:text-accent">
                      {page.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-ink-secondary">
                      {page.summary}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-ink-muted">
                    {page.readingMinutes}&nbsp;min
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Canonical Specs */}
      <section className="border-t border-line pt-6">
        <h2 className="text-sm font-semibold text-ink">
          Canonical Repository Specifications
        </h2>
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
      </section>
    </div>
  );
}
