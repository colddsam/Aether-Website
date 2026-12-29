import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Download,
} from "lucide-react";
import { CodeBlock } from "@/components/CodeBlock";
import { RendererTierTabs } from "@/components/RendererTierTabs";
import { SourceBadgeLink } from "@/components/SourceBadgeLink";
import {
  FEATURE_GROUPS,
  GAME_EXPORT_TARGETS,
  MCP_TOOL_FAMILIES,
  VM_DEVICE_PROFILES,
  getFeatureBySlug,
} from "@/data/engine-facts";

interface FeatureDetailProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return FEATURE_GROUPS.map((group) => ({ slug: group.slug }));
}

export async function generateMetadata({
  params,
}: FeatureDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const group = getFeatureBySlug(slug);
  if (!group) {
    return { title: "Feature Not Found" };
  }
  return {
    title: `${group.shortTitle} — ${group.title}`,
    description: group.summary,
  };
}

export default async function FeatureDetailPage({
  params,
}: FeatureDetailProps) {
  const { slug } = await params;
  const index = FEATURE_GROUPS.findIndex((f) => f.slug === slug);
  if (index === -1) {
    notFound();
  }

  const group = FEATURE_GROUPS[index];
  const prev = index > 0 ? FEATURE_GROUPS[index - 1] : null;
  const next =
    index < FEATURE_GROUPS.length - 1 ? FEATURE_GROUPS[index + 1] : null;

  return (
    <div>
      {/* Breadcrumb & Header */}
      <section className="border-b border-line-subtle bg-workstation-grid">
        <div className="mx-auto max-w-[1240px] px-4 py-12 sm:px-6">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 font-mono text-xs text-ink-muted"
          >
            <Link href="/" className="hover:text-ink">
              Overview
            </Link>
            <span>/</span>
            <Link href="/features" className="hover:text-ink">
              Features
            </Link>
            <span>/</span>
            <span className="text-ink">{group.shortTitle}</span>
          </nav>

          <div className="mt-4 flex flex-wrap gap-2 font-mono text-xs">
            {group.crateNames.map((crate) => (
              <span
                key={crate}
                className="rounded border border-line bg-surface px-2 py-0.5 text-accent"
              >
                {crate}
              </span>
            ))}
          </div>

          <h1 className="mt-3 max-w-3xl text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {group.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-secondary">
            {group.summary}
          </p>

          <dl className="mt-8 grid grid-cols-2 gap-4 rounded-md border border-line bg-surface p-4 sm:grid-cols-4">
            {group.specs.map((spec) => (
              <div key={spec.label}>
                <dt className="font-mono text-[11px] text-ink-muted">
                  {spec.label}
                </dt>
                <dd className="mt-1 font-mono text-xs font-medium text-ink">
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            {/* Problem / Benefit */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-md border border-line bg-surface p-5">
                <h2 className="font-mono text-xs text-ink-muted">
                  Engineering Problem
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  {group.problemSolved}
                </p>
              </div>
              <div className="rounded-md border border-accent/40 bg-surface p-5">
                <h2 className="font-mono text-xs text-accent">
                  Aether Approach
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink">
                  {group.benefit}
                </p>
              </div>
            </div>

            {/* Verified Capabilities */}
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-ink">
                Implemented Capabilities
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {group.capabilities.map((cap) => (
                  <div
                    key={cap.heading}
                    className="rounded-md border border-line bg-surface p-4"
                  >
                    <h3 className="text-sm font-semibold text-ink">
                      {cap.heading}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                      {cap.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Subsystem-Specific Deep Tables / Interactive Tabs */}
            {group.slug === "gpu-renderer" ? (
              <div>
                <h2 className="mb-4 text-xl font-semibold tracking-tight text-ink">
                  Hardware Tier Pipeline Comparison
                </h2>
                <RendererTierTabs />
              </div>
            ) : null}

            {group.slug === "export-pipeline" ? (
              <div className="overflow-hidden rounded-md border border-line bg-surface">
                <div className="border-b border-line bg-canvas px-4 py-3">
                  <h2 className="text-sm font-semibold text-ink">
                    All 7 Game Export Targets (`aether build --target`)
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-line bg-canvas font-mono text-[11px] text-ink-muted">
                      <tr>
                        <th className="px-4 py-2.5">Target</th>
                        <th className="px-4 py-2.5">Output</th>
                        <th className="px-4 py-2.5">Host Toolchain</th>
                        <th className="px-4 py-2.5">Notes & Caveats</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line-subtle">
                      {GAME_EXPORT_TARGETS.map((t) => (
                        <tr key={t.id}>
                          <td className="whitespace-nowrap px-4 py-2.5 font-mono text-accent">
                            {t.id}
                          </td>
                          <td className="whitespace-nowrap px-4 py-2.5 text-ink">
                            {t.outputFormat}
                          </td>
                          <td className="px-4 py-2.5 text-ink-secondary">
                            {t.hostRequirements}
                          </td>
                          <td className="px-4 py-2.5 text-ink-secondary">
                            {t.hasCaveat ? (
                              <span className="text-amber">{t.statusNote}</span>
                            ) : (
                              t.statusNote
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}

            {group.slug === "device-vm-lab" ? (
              <div className="overflow-hidden rounded-md border border-line bg-surface">
                <div className="border-b border-line bg-canvas px-4 py-3">
                  <h2 className="text-sm font-semibold text-ink">
                    Calibrated Device Profiles (`crates/aether_vm/src/profile.rs`)
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-line bg-canvas font-mono text-[11px] text-ink-muted">
                      <tr>
                        <th className="px-4 py-2.5">Profile ID</th>
                        <th className="px-4 py-2.5">Hardware & Runner</th>
                        <th className="px-4 py-2.5">Pass Thresholds</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line-subtle">
                      {VM_DEVICE_PROFILES.map((p) => (
                        <tr key={p.id}>
                          <td className="whitespace-nowrap px-4 py-2.5 font-mono text-accent">
                            {p.id}
                          </td>
                          <td className="px-4 py-2.5 text-ink-secondary">
                            <div className="font-medium text-ink">
                              {p.runner} ({p.resolution})
                            </div>
                            <div>{p.hardware}</div>
                          </td>
                          <td className="px-4 py-2.5 font-mono text-[11px] text-ink-secondary">
                            {p.thresholds}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}

            {group.slug === "agent-workflows" ? (
              <div className="space-y-3">
                <h2 className="text-xl font-semibold tracking-tight text-ink">
                  17 Exposed MCP Tools (`crates/aether_agent/src/server.rs`)
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {MCP_TOOL_FAMILIES.map((fam) => (
                    <div
                      key={fam.family}
                      className="rounded-md border border-line bg-surface p-4"
                    >
                      <div className="font-mono text-xs font-semibold text-accent">
                        {fam.family}
                      </div>
                      <ul className="mt-2.5 space-y-2 text-xs">
                        {fam.tools.map((tool) => (
                          <li key={tool.name}>
                            <code className="font-mono text-ink">
                              {tool.name}
                            </code>
                            <span className="text-ink-secondary">
                              {" "}
                              — {tool.summary}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Workflow Code Block */}
            <div>
              <h2 className="mb-3 text-xl font-semibold tracking-tight text-ink">
                Practical Workflow
              </h2>
              <CodeBlock
                title={group.workflowSnippet.title}
                language={group.workflowSnippet.language}
                code={group.workflowSnippet.code}
              />
            </div>
          </div>

          {/* Right Technical Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="rounded-md border border-line bg-surface p-5">
              <h2 className="font-mono text-xs font-medium text-ink">
                Architectural Invariants
              </h2>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-ink-secondary">
                {group.architectureNotes.map((note) => (
                  <li key={note} className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>

            {group.caveats && group.caveats.length > 0 ? (
              <div className="rounded-md border border-amber/35 bg-amber-dim p-5">
                <div className="flex items-center gap-2 font-mono text-xs font-medium text-amber">
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                  <span>Known v0.1.0 Caveats</span>
                </div>
                <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-ink-secondary">
                  {group.caveats.map((caveat) => (
                    <li key={caveat}>• {caveat}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="rounded-md border border-line bg-surface p-5">
              <h2 className="font-mono text-xs font-medium text-ink">
                Canonical Source Files
              </h2>
              <p className="mt-1 text-xs text-ink-muted">
                Verify implementation details directly in the Aether repository:
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {group.sourceLinks.map((src) => (
                  <SourceBadgeLink
                    key={src.path}
                    label={src.label}
                    path={src.path}
                  />
                ))}
              </div>
            </div>

            <div className="rounded-md border border-line-strong bg-surface p-5">
              <h2 className="text-sm font-semibold text-ink">
                Continue in Documentation
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                Step-by-step commands, configuration flags, and troubleshooting
                for {group.shortTitle}.
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <Link
                  href={`/docs/${group.docSlug}`}
                  className="inline-flex items-center justify-center gap-2 rounded bg-accent px-4 py-2 text-xs font-semibold text-accent-ink hover:bg-accent-strong"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Read: {group.docTitle}</span>
                </Link>
                <Link
                  href="/download"
                  className="inline-flex items-center justify-center gap-2 rounded border border-line bg-raised px-4 py-2 text-xs font-medium text-ink hover:border-line-strong"
                >
                  <Download className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>Download or Build Aether</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {/* Prev / Next Subsystem Footer */}
        <nav
          aria-label="Subsystem navigation"
          className="mt-14 grid gap-4 border-t border-line pt-8 sm:grid-cols-2"
        >
          {prev ? (
            <Link
              href={`/features/${prev.slug}`}
              className="group rounded-md border border-line bg-surface p-4 transition-colors hover:border-line-strong hover:bg-raised"
            >
              <div className="inline-flex items-center gap-1 font-mono text-xs text-ink-muted">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Previous subsystem</span>
              </div>
              <div className="mt-1 text-sm font-semibold text-ink group-hover:text-accent">
                {prev.shortTitle}
              </div>
            </Link>
          ) : (
            <div />
          )}

          {next ? (
            <Link
              href={`/features/${next.slug}`}
              className="group rounded-md border border-line bg-surface p-4 text-right transition-colors hover:border-line-strong hover:bg-raised"
            >
              <div className="inline-flex items-center justify-end gap-1 font-mono text-xs text-ink-muted">
                <span>Next subsystem</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
              <div className="mt-1 text-sm font-semibold text-ink group-hover:text-accent">
                {next.shortTitle}
              </div>
            </Link>
          ) : null}
        </nav>
      </section>
    </div>
  );
}
