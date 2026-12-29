import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, BookOpen, Workflow } from "lucide-react";
import { CodeBlock } from "@/components/CodeBlock";
import { SourceBadgeLink } from "@/components/SourceBadgeLink";
import { FEATURE_GROUPS, WORKSPACE_CRATES } from "@/data/engine-facts";

export const metadata: Metadata = {
  title: "Features & Architecture",
  description:
    "Technical breakdown of Aether Engine's ECS & CommandBus editor, BMesh 3D Studio, tiered wgpu renderer, XPBD physics, spatial audio, Rhai scripting, 7-target exporter, VM device lab, and local MCP server.",
};

const WORKFLOW_PRESET_BY_SLUG: Record<string, string> = {
  "editor-and-ecs": "command-bus",
  "3d-studio": "studio-pipeline",
  "gpu-renderer": "render-graph",
  "physics-audio-scripting": "gameplay-loop",
  "export-pipeline": "export-and-vm",
  "device-vm-lab": "export-and-vm",
  "agent-workflows": "mcp-automation",
};

export default function FeaturesOverviewPage() {
  return (
    <div>
      {/* Clean Typographic Header (Zero Eyebrow Kicker, Zero Wallpaper Grid) */}
      <section className="border-b border-line-subtle">
        <div className="mx-auto max-w-[1260px] px-4 py-14 sm:px-6">
          <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Seven integrated Rust subsystems, zero hidden runtime magic.
          </h1>
          <p className="mt-4 max-w-[66ch] text-base leading-relaxed text-ink-secondary">
            Every capability in Aether maps to an explicit Cargo crate under{" "}
            <code className="font-mono text-sm text-ink">crates/</code> or{" "}
            <code className="font-mono text-sm text-ink">apps/</code>. Editor
            crates (<code className="font-mono text-sm text-ink">aether_ui</code>,{" "}
            <code className="font-mono text-sm text-ink">aether_dcc</code>,{" "}
            <code className="font-mono text-sm text-ink">aether_agent</code>) are
            excluded automatically when compiling standalone player builds.
          </p>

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

      {/* Editorial Asymmetric Subsystem Dossier (Open Hairlines, Zero Nested Card Soup) */}
      <div className="divide-y divide-line-subtle">
        {FEATURE_GROUPS.map((group, idx) => {
          const reversed = idx % 2 === 1;
          const wfPreset =
            WORKFLOW_PRESET_BY_SLUG[group.slug] ?? "command-bus";

          return (
            <section
              key={group.slug}
              id={group.slug}
              className={idx % 2 === 1 ? "bg-surface/55" : "bg-canvas"}
            >
              <div className="mx-auto max-w-[1260px] px-4 py-16 sm:px-6">
                <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
                  <div
                    className={`lg:col-span-6 ${
                      reversed ? "lg:order-2" : "lg:order-1"
                    }`}
                  >
                    <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
                      {group.title}
                    </h2>

                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 font-mono text-xs">
                      {group.crateNames.map((crate) => (
                        <span
                          key={crate}
                          className="rounded border border-line bg-surface px-2 py-0.5 text-accent"
                        >
                          {crate}
                        </span>
                      ))}
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
                      {group.problemSolved}
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-ink">
                      {group.benefit}
                    </p>

                    <dl className="mt-6 divide-y divide-line-subtle border-y border-line-subtle">
                      {group.capabilities.map((cap) => (
                        <div key={cap.heading} className="py-3">
                          <dt className="text-xs font-semibold text-ink">
                            {cap.heading}
                          </dt>
                          <dd className="mt-1 text-xs leading-relaxed text-ink-secondary">
                            {cap.detail}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    {group.caveats && group.caveats.length > 0 ? (
                      <div className="mt-4 flex items-start gap-2.5 rounded-md border border-amber/35 bg-amber-dim p-3.5 text-xs text-ink-secondary">
                        <AlertTriangle
                          className="mt-0.5 h-4 w-4 shrink-0 text-amber"
                          aria-hidden="true"
                        />
                        <ul className="space-y-1">
                          {group.caveats.map((c) => (
                            <li key={c}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    <div className="mt-6 flex flex-wrap items-center gap-2.5">
                      <Link
                        href={`/features/${group.slug}`}
                        className="rounded bg-accent px-3.5 py-2 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-strong"
                      >
                        Interactive Spec
                      </Link>
                      <Link
                        href={`/workflows?preset=${wfPreset}`}
                        className="inline-flex items-center gap-1.5 rounded border border-line-strong bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-raised"
                      >
                        <Workflow
                          className="h-3.5 w-3.5 text-accent"
                          aria-hidden="true"
                        />
                        <span>Node Workflow</span>
                      </Link>
                      <Link
                        href={`/docs/${group.docSlug}`}
                        className="inline-flex items-center gap-1.5 rounded border border-line bg-surface px-3.5 py-2 text-xs font-medium text-ink-secondary transition-colors hover:text-ink"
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
                    className={`space-y-5 lg:col-span-6 ${
                      reversed ? "lg:order-1" : "lg:order-2"
                    }`}
                  >
                    <CodeBlock
                      title={group.workflowSnippet.title}
                      language={group.workflowSnippet.language}
                      code={group.workflowSnippet.code}
                    />

                    <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-4 font-mono text-xs tabular-nums">
                      {group.specs.map((spec) => (
                        <div key={spec.label}>
                          <dt className="text-[11px] text-ink-muted">
                            {spec.label}
                          </dt>
                          <dd className="mt-0.5 text-ink">{spec.value}</dd>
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

      {/* Complete Cargo Workspace Ledger */}
      <section className="border-t border-line bg-surface">
        <div className="mx-auto max-w-[1260px] px-4 py-16 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-ink">
                13 Modular Library Crates & 3 Application Binaries
              </h2>
              <p className="mt-1 text-sm text-ink-secondary">
                Verified workspace layout from root{" "}
                <code className="font-mono text-xs text-ink">Cargo.toml</code>{" "}
                and <code className="font-mono text-xs text-ink">ARCHITECTURE.md</code>.
              </p>
            </div>
            <SourceBadgeLink label="ARCHITECTURE.md" path="ARCHITECTURE.md" />
          </div>

          <div className="mt-6 overflow-x-auto border-t border-line">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-line font-mono text-[11px] text-ink-muted">
                <tr>
                  <th className="py-3 pr-6">Workspace Path</th>
                  <th className="py-3">Responsibility</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-subtle">
                {WORKSPACE_CRATES.map((item) => (
                  <tr key={item.path}>
                    <td className="whitespace-nowrap py-2.5 pr-6 font-mono text-accent">
                      {item.path}
                    </td>
                    <td className="py-2.5 text-ink-secondary">{item.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
