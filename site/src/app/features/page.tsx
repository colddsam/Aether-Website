import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, BookOpen } from "lucide-react";
import { CodeBlock } from "@/components/CodeBlock";
import { SourceBadgeLink } from "@/components/SourceBadgeLink";
import { FEATURE_GROUPS, WORKSPACE_CRATES } from "@/data/engine-facts";

export const metadata: Metadata = {
  title: "Features & Architecture",
  description:
    "Technical breakdown of Aether Engine's ECS & CommandBus editor, BMesh 3D Studio, tiered wgpu renderer, XPBD physics, spatial audio, Rhai scripting, 7-target exporter, VM device lab, and local MCP server.",
};

export default function FeaturesOverviewPage() {
  return (
    <div>
      {/* Header */}
      <section className="border-b border-line-subtle bg-workstation-grid">
        <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6">
          <p className="font-mono text-xs text-accent">
            Architecture & Subsystem Inventory · v0.1.0
          </p>
          <h1 className="mt-2 max-w-3xl text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Seven integrated Rust subsystems, zero hidden runtime magic.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-secondary">
            Every capability in Aether maps to an explicit Cargo crate under{" "}
            <code className="font-mono text-sm text-ink">crates/</code> or{" "}
            <code className="font-mono text-sm text-ink">apps/</code>. Editor-only
            crates (<code className="font-mono text-sm text-ink">aether_ui</code>,{" "}
            <code className="font-mono text-sm text-ink">aether_dcc</code>,{" "}
            <code className="font-mono text-sm text-ink">aether_agent</code>) are
            excluded automatically when compiling standalone player games.
          </p>

          {/* Anchor Jump Strip */}
          <nav
            aria-label="Feature sections"
            className="mt-8 flex flex-wrap gap-2"
          >
            {FEATURE_GROUPS.map((group) => (
              <a
                key={group.slug}
                href={`#${group.slug}`}
                className="rounded border border-line bg-surface px-3 py-1.5 font-mono text-xs text-ink-secondary transition-colors hover:border-line-strong hover:bg-raised hover:text-ink"
              >
                {group.shortTitle}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {/* Editorial Subsystem Sections */}
      <div className="divide-y divide-line-subtle">
        {FEATURE_GROUPS.map((group, idx) => {
          const reversed = idx % 2 === 1;
          return (
            <section
              key={group.slug}
              id={group.slug}
              className={idx % 2 === 1 ? "bg-surface/60" : "bg-canvas"}
            >
              <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6">
                <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
                  <div
                    className={`lg:col-span-6 ${
                      reversed ? "lg:order-2" : "lg:order-1"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                      {group.crateNames.map((crate) => (
                        <span
                          key={crate}
                          className="rounded border border-line bg-surface px-2 py-0.5 text-accent"
                        >
                          {crate}
                        </span>
                      ))}
                    </div>

                    <h2 className="mt-3 text-2xl font-semibold tracking-tight text-ink">
                      {group.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                      {group.problemSolved}
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-ink">
                      <strong className="font-medium text-accent">
                        Developer benefit:
                      </strong>{" "}
                      {group.benefit}
                    </p>

                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      {group.capabilities.map((cap) => (
                        <div
                          key={cap.heading}
                          className="rounded border border-line-subtle bg-surface p-3.5"
                        >
                          <h3 className="text-xs font-semibold text-ink">
                            {cap.heading}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                            {cap.detail}
                          </p>
                        </div>
                      ))}
                    </div>

                    {group.caveats && group.caveats.length > 0 ? (
                      <div className="mt-4 rounded border border-amber/35 bg-amber-dim p-3.5">
                        <div className="flex items-center gap-1.5 font-mono text-[11px] font-medium text-amber">
                          <AlertTriangle
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          <span>Current v0.1.0 Scope & Caveats</span>
                        </div>
                        <ul className="mt-1.5 space-y-1 text-xs text-ink-secondary">
                          {group.caveats.map((c) => (
                            <li key={c}>• {c}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <Link
                        href={`/features/${group.slug}`}
                        className="rounded bg-accent px-3.5 py-2 text-xs font-semibold text-accent-ink hover:bg-accent-strong"
                      >
                        Subsystem Specification
                      </Link>
                      <Link
                        href={`/docs/${group.docSlug}`}
                        className="inline-flex items-center gap-1.5 rounded border border-line-strong bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:bg-raised"
                      >
                        <BookOpen
                          className="h-3.5 w-3.5 text-accent"
                          aria-hidden="true"
                        />
                        <span>{group.docTitle}</span>
                      </Link>
                    </div>
                  </div>

                  <div
                    className={`space-y-4 lg:col-span-6 ${
                      reversed ? "lg:order-1" : "lg:order-2"
                    }`}
                  >
                    <CodeBlock
                      title={group.workflowSnippet.title}
                      language={group.workflowSnippet.language}
                      code={group.workflowSnippet.code}
                    />

                    <dl className="grid grid-cols-2 gap-2.5 rounded-md border border-line bg-surface p-4">
                      {group.specs.map((spec) => (
                        <div key={spec.label}>
                          <dt className="font-mono text-[11px] text-ink-muted">
                            {spec.label}
                          </dt>
                          <dd className="mt-0.5 font-mono text-xs text-ink">
                            {spec.value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    <div className="flex flex-wrap items-center gap-2">
                      {group.sourceLinks.map((src) => (
                        <SourceBadgeLink
                          key={src.path}
                          label={src.label}
                          path={src.path}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Complete Cargo Workspace Map */}
      <section className="border-t border-line bg-surface">
        <div className="mx-auto max-w-[1240px] px-4 py-16 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs text-accent">
                Cargo.toml · Workspace Structure
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
                13 Modular Library Crates & 3 Application Targets
              </h2>
            </div>
            <SourceBadgeLink label="ARCHITECTURE.md" path="ARCHITECTURE.md" />
          </div>

          <div className="mt-6 overflow-hidden rounded-md border border-line bg-canvas">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-line bg-surface font-mono text-[11px] text-ink-muted">
                  <tr>
                    <th className="px-4 py-3">Workspace Path</th>
                    <th className="px-4 py-3">Responsibility</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-subtle">
                  {WORKSPACE_CRATES.map((item) => (
                    <tr key={item.path}>
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono text-accent">
                        {item.path}
                      </td>
                      <td className="px-4 py-2.5 text-ink-secondary">
                        {item.role}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
