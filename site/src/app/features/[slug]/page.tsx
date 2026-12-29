import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Download,
  Workflow,
} from "lucide-react";
import { CliCommandBuilder } from "@/components/CliCommandBuilder";
import { CodeBlock } from "@/components/CodeBlock";
import { InteractiveEditorSchematic } from "@/components/InteractiveEditorSchematic";
import { McpToolExplorer } from "@/components/McpToolExplorer";
import { RendererTierTabs } from "@/components/RendererTierTabs";
import { RhaiScriptPlayground } from "@/components/RhaiScriptPlayground";
import { SourceBadgeLink } from "@/components/SourceBadgeLink";
import { StudioKeymapExplorer } from "@/components/StudioKeymapExplorer";
import {
  FEATURE_GROUPS,
  getFeatureBySlug,
} from "@/data/engine-facts";

interface FeatureDetailProps {
  params: Promise<{ slug: string }>;
}

const WORKFLOW_PRESET_BY_SLUG: Record<string, string> = {
  "editor-and-ecs": "command-bus",
  "3d-studio": "studio-pipeline",
  "gpu-renderer": "render-graph",
  "physics-audio-scripting": "gameplay-loop",
  "export-pipeline": "export-and-vm",
  "device-vm-lab": "export-and-vm",
  "agent-workflows": "mcp-automation",
};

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
  const wfPreset = WORKFLOW_PRESET_BY_SLUG[group.slug] ?? "command-bus";

  return (
    <div>
      {/* Clean Typographic Header */}
      <section className="border-b border-line-subtle">
        <div className="mx-auto max-w-[1260px] px-4 py-12 sm:px-6">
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

          <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {group.title}
          </h1>

          <div className="mt-3 flex flex-wrap gap-2 font-mono text-xs">
            {group.crateNames.map((crate) => (
              <span
                key={crate}
                className="rounded border border-line bg-surface px-2 py-0.5 text-accent"
              >
                {crate}
              </span>
            ))}
          </div>

          <p className="mt-4 max-w-[66ch] text-base leading-relaxed text-ink-secondary">
            {group.summary}
          </p>

          <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-line pt-5 font-mono text-xs tabular-nums sm:grid-cols-4">
            {group.specs.map((spec) => (
              <div key={spec.label}>
                <dt className="text-[11px] text-ink-muted">{spec.label}</dt>
                <dd className="mt-1 font-medium text-ink">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Main Content + Interactive Instrument */}
      <section className="mx-auto max-w-[1260px] px-4 py-14 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-12 lg:col-span-8">
            <div className="grid gap-8 border-b border-line pb-8 sm:grid-cols-2">
              <div>
                <h2 className="text-base font-semibold text-ink">
                  Engineering Problem
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  {group.problemSolved}
                </p>
              </div>
              <div>
                <h2 className="text-base font-semibold text-accent">
                  Aether Architecture
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink">
                  {group.benefit}
                </p>
              </div>
            </div>

            {/* Subsystem-Specific Interactive Instrument */}
            {group.slug === "editor-and-ecs" ? (
              <InteractiveEditorSchematic />
            ) : null}
            {group.slug === "3d-studio" ? <StudioKeymapExplorer /> : null}
            {group.slug === "gpu-renderer" ? <RendererTierTabs /> : null}
            {group.slug === "physics-audio-scripting" ? (
              <RhaiScriptPlayground />
            ) : null}
            {group.slug === "export-pipeline" ? (
              <CliCommandBuilder defaultMode="build" />
            ) : null}
            {group.slug === "device-vm-lab" ? (
              <CliCommandBuilder defaultMode="test" />
            ) : null}
            {group.slug === "agent-workflows" ? <McpToolExplorer /> : null}

            {/* Verified Capabilities Ledger */}
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-ink">
                Implemented Capabilities
              </h2>
              <dl className="mt-4 divide-y divide-line-subtle border-y border-line">
                {group.capabilities.map((cap) => (
                  <div key={cap.heading} className="py-4">
                    <dt className="text-sm font-semibold text-ink">
                      {cap.heading}
                    </dt>
                    <dd className="mt-1 text-xs leading-relaxed text-ink-secondary">
                      {cap.detail}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Practical CLI / Code Snippet */}
            <div>
              <h2 className="mb-3 text-xl font-semibold tracking-tight text-ink">
                Command & Code Reference
              </h2>
              <CodeBlock
                title={group.workflowSnippet.title}
                language={group.workflowSnippet.language}
                code={group.workflowSnippet.code}
              />
            </div>
          </div>

          {/* Right Technical Column */}
          <aside className="space-y-8 lg:col-span-4">
            <div className="rounded-lg border border-line-strong bg-surface p-5">
              <h2 className="text-sm font-semibold text-ink">
                Interactive Workflow & Manual
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                Trace {group.shortTitle} live on the node workflow canvas or
                open the full reference chapter.
              </p>
              <div className="mt-4 flex flex-col gap-2.5">
                <Link
                  href={`/workflows?preset=${wfPreset}`}
                  className="inline-flex items-center justify-center gap-2 rounded bg-accent px-4 py-2 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-strong"
                >
                  <Workflow className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Trace in Workflow Studio</span>
                </Link>
                <Link
                  href={`/docs/${group.docSlug}`}
                  className="inline-flex items-center justify-center gap-2 rounded border border-line-strong bg-raised px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-accent/50"
                >
                  <BookOpen
                    className="h-3.5 w-3.5 text-accent"
                    aria-hidden="true"
                  />
                  <span>Docs: {group.docTitle}</span>
                </Link>
                <Link
                  href="/download"
                  className="inline-flex items-center justify-center gap-2 rounded border border-line bg-canvas px-4 py-2 text-xs font-medium text-ink-secondary transition-colors hover:text-ink"
                >
                  <Download className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>Download or Build</span>
                </Link>
              </div>
            </div>

            <div className="border-t border-line pt-6">
              <h2 className="text-sm font-semibold text-ink">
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
              <div className="rounded-md border border-amber/35 bg-amber-dim p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber">
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                  <span>Known v0.1.0 Caveats</span>
                </div>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink-secondary">
                  {group.caveats.map((caveat) => (
                    <li key={caveat}>{caveat}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="border-t border-line pt-6">
              <h2 className="text-sm font-semibold text-ink">
                Canonical Source Files
              </h2>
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
          </aside>
        </div>

        <nav
          aria-label="Subsystem navigation"
          className="mt-14 grid gap-4 border-t border-line pt-8 sm:grid-cols-2"
        >
          {prev ? (
            <Link
              href={`/features/${prev.slug}`}
              className="group rounded-lg border border-line bg-surface p-4 transition-colors hover:border-line-strong hover:bg-raised"
            >
              <div className="inline-flex items-center gap-1 font-mono text-xs text-ink-muted">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Previous</span>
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
              className="group rounded-lg border border-line bg-surface p-4 text-right transition-colors hover:border-line-strong hover:bg-raised"
            >
              <div className="inline-flex items-center justify-end gap-1 font-mono text-xs text-ink-muted">
                <span>Next</span>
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
