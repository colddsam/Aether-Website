import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Info,
  Workflow,
} from "lucide-react";
import { CliCommandBuilder } from "@/components/CliCommandBuilder";
import { CodeBlock } from "@/components/CodeBlock";
import { DocsTableOfContents } from "@/components/DocsTableOfContents";
import { HostReadinessAdvisor } from "@/components/HostReadinessAdvisor";
import { InteractiveEditorSchematic } from "@/components/InteractiveEditorSchematic";
import { McpToolExplorer } from "@/components/McpToolExplorer";
import { RendererTierTabs } from "@/components/RendererTierTabs";
import { RhaiScriptPlayground } from "@/components/RhaiScriptPlayground";
import { SourceBadgeLink } from "@/components/SourceBadgeLink";
import { StudioKeymapExplorer } from "@/components/StudioKeymapExplorer";
import {
  DOC_PAGES,
  getDocBySlug,
  getDocNeighbors,
  type DocBlock,
} from "@/data/docs";

interface DocArticleProps {
  params: Promise<{ slug: string[] }>;
}

const DOC_WORKFLOW_MAP: Record<
  string,
  { preset: string; label: string }
> = {
  "getting-started/requirements": {
    preset: "export-and-vm",
    label: "Toolchain & Build Workflow",
  },
  "getting-started/install-and-run": {
    preset: "command-bus",
    label: "Editor & CommandBus Workflow",
  },
  "getting-started/first-scene": {
    preset: "gameplay-loop",
    label: "60 Hz Gameplay & Hot-Reload Workflow",
  },
  "editor/overview": {
    preset: "command-bus",
    label: "CommandBus & ECS Workflow",
  },
  "editor/3d-studio": {
    preset: "studio-pipeline",
    label: "3D Studio -> WGSL Workflow",
  },
  "rendering/tiers-and-capabilities": {
    preset: "render-graph",
    label: "Tiered wgpu RenderGraph Workflow",
  },
  "gameplay/physics-audio-scripting": {
    preset: "gameplay-loop",
    label: "XPBD, Audio & Rhai Workflow",
  },
  "build/exporting-games": {
    preset: "export-and-vm",
    label: ".aetherpak Export Workflow",
  },
  "testing/device-vm-lab": {
    preset: "export-and-vm",
    label: "Device & VM Soak Lab Workflow",
  },
  "automation/native-mcp": {
    preset: "mcp-automation",
    label: "Local MCP Agent Loop Workflow",
  },
  "reference/cli": {
    preset: "export-and-vm",
    label: "Headless CLI Build & Test Workflow",
  },
  "troubleshooting/known-limitations": {
    preset: "export-and-vm",
    label: "Export & Platform Gates Workflow",
  },
};

export function generateStaticParams() {
  return DOC_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({
  params,
}: DocArticleProps): Promise<Metadata> {
  const { slug } = await params;
  const doc = getDocBySlug(slug);
  if (!doc) {
    return { title: "Doc Not Found" };
  }
  return {
    title: `${doc.title} — Docs`,
    description: doc.summary,
  };
}

function renderInlineFormatting(text: string): ReactNode {
  const segments = text.split(/(`[^`]+`)/g);
  return segments.map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={idx}
          className="rounded border border-line-subtle bg-raised px-1.5 py-0.5 font-mono text-[12px] text-ink"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function RenderDocBlock({ block }: { block: DocBlock }) {
  switch (block.type) {
    case "paragraph":
      return (
        <p className="max-w-[72ch] text-sm leading-7 text-ink-secondary">
          {renderInlineFormatting(block.text)}
        </p>
      );

    case "list":
      return (
        <ul className="max-w-[72ch] space-y-3 text-sm leading-relaxed text-ink-secondary">
          {block.items.map((item, i) => (
            <li key={i} className="flex gap-2.5">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
              <div>
                {item.term ? (
                  <>
                    <strong className="font-semibold text-ink">
                      {renderInlineFormatting(item.term)}:
                    </strong>{" "}
                  </>
                ) : null}
                <span>{renderInlineFormatting(item.text)}</span>
              </div>
            </li>
          ))}
        </ul>
      );

    case "code":
      return (
        <CodeBlock
          title={block.title}
          language={block.language}
          code={block.code}
        />
      );

    case "table":
      return (
        <div className="overflow-hidden rounded-lg border border-line bg-surface">
          {block.caption ? (
            <div className="border-b border-line bg-canvas px-4 py-2 font-mono text-xs text-ink-muted">
              {block.caption}
            </div>
          ) : null}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-line bg-canvas font-mono text-[11px] text-ink-muted">
                <tr>
                  {block.headers.map((header) => (
                    <th key={header} className="px-4 py-2.5">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line-subtle tabular-nums">
                {block.rows.map((row, rowIdx) => (
                  <tr key={rowIdx}>
                    {row.map((cell, cellIdx) => (
                      <td
                        key={cellIdx}
                        className={`px-4 py-2.5 leading-relaxed ${
                          cellIdx === 0
                            ? "whitespace-nowrap text-ink"
                            : "text-ink-secondary"
                        }`}
                      >
                        {renderInlineFormatting(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );

    case "callout":
      return (
        <div
          className={`rounded-lg border p-4 ${
            block.tone === "warning"
              ? "border-amber/40 bg-amber-dim"
              : "border-accent/35 bg-accent-dim"
          }`}
        >
          <div
            className={`flex items-center gap-2 text-xs font-semibold ${
              block.tone === "warning" ? "text-amber" : "text-accent"
            }`}
          >
            {block.tone === "warning" ? (
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Info className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{block.title}</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
            {renderInlineFormatting(block.text)}
          </p>
        </div>
      );
  }
}

function InteractiveDocWidget({ slugPath }: { slugPath: string }) {
  switch (slugPath) {
    case "getting-started/requirements":
      return <HostReadinessAdvisor />;
    case "getting-started/install-and-run":
      return <CliCommandBuilder defaultMode="editor" />;
    case "editor/overview":
      return <InteractiveEditorSchematic />;
    case "editor/3d-studio":
      return <StudioKeymapExplorer />;
    case "rendering/tiers-and-capabilities":
      return <RendererTierTabs />;
    case "gameplay/physics-audio-scripting":
      return <RhaiScriptPlayground />;
    case "build/exporting-games":
      return <CliCommandBuilder defaultMode="build" />;
    case "testing/device-vm-lab":
      return <CliCommandBuilder defaultMode="test" />;
    case "automation/native-mcp":
      return <McpToolExplorer />;
    case "reference/cli":
      return <CliCommandBuilder defaultMode="build" />;
    default:
      return null;
  }
}

export default async function DocArticlePage({ params }: DocArticleProps) {
  const { slug } = await params;
  const doc = getDocBySlug(slug);
  if (!doc) {
    notFound();
  }

  const { prev, next } = getDocNeighbors(doc.slugPath);
  const wfBridge = DOC_WORKFLOW_MAP[doc.slugPath];
  const interactiveWidget = <InteractiveDocWidget slugPath={doc.slugPath} />;

  return (
    <div className="xl:grid xl:grid-cols-12 xl:gap-10">
      <article className="min-w-0 xl:col-span-9">
        {/* Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 font-mono text-xs text-ink-muted"
        >
          <Link href="/docs" className="hover:text-ink">
            Docs
          </Link>
          <span>/</span>
          <span>{doc.category}</span>
          <span>/</span>
          <span className="text-ink">{doc.title}</span>
        </nav>

        {/* Article Header */}
        <header className="mt-4 border-b border-line pb-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <h1 className="text-3xl font-semibold tracking-tight text-ink">
              {doc.title}
            </h1>
            {wfBridge ? (
              <Link
                href={`/workflows?preset=${wfBridge.preset}`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded border border-accent/45 bg-accent-dim px-3 py-1.5 font-mono text-xs font-medium text-accent transition-colors hover:bg-accent hover:text-accent-ink"
              >
                <Workflow className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{wfBridge.label}</span>
              </Link>
            ) : null}
          </div>

          <p className="mt-3 max-w-[68ch] text-base leading-relaxed text-ink-secondary">
            {doc.summary}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="rounded border border-line bg-surface px-2 py-0.5 font-mono text-[11px] tabular-nums text-ink-muted">
              v0.1.0 · {doc.readingMinutes}&nbsp;min read
            </span>
            {doc.sourceLinks.map((src) => (
              <SourceBadgeLink
                key={src.path}
                label={src.label}
                path={src.path}
              />
            ))}
          </div>
        </header>

        {/* Compact Mobile / Tablet Jump Strip */}
        {doc.sections.length > 1 ? (
          <nav
            aria-label="On this page"
            className="mt-6 border-b border-line-subtle pb-4 xl:hidden"
          >
            <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
              {doc.sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="text-accent underline-offset-4 hover:underline"
                  >
                    {section.heading}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        {/* Interactive Instrument Mounted Directly Inside the Documentation Chapter */}
        {interactiveWidget ? (
          <div className="mt-8">{interactiveWidget}</div>
        ) : null}

        {/* Documentation Sections */}
        <div className="mt-10 space-y-12">
          {doc.sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-24 space-y-4"
            >
              <h2 className="text-xl font-semibold tracking-tight text-ink">
                <a href={`#${section.id}`} className="hover:text-accent">
                  {section.heading}
                </a>
              </h2>
              {section.blocks.map((block, idx) => (
                <RenderDocBlock key={idx} block={block} />
              ))}
            </section>
          ))}
        </div>

        {/* Previous / Next Pagination */}
        <nav
          aria-label="Documentation chapter pagination"
          className="mt-12 grid gap-4 border-t border-line pt-8 sm:grid-cols-2"
        >
          {prev ? (
            <Link
              href={`/docs/${prev.slugPath}`}
              className="group rounded-lg border border-line bg-surface p-4 transition-colors hover:border-line-strong hover:bg-raised"
            >
              <div className="inline-flex items-center gap-1 font-mono text-xs text-ink-muted">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Previous</span>
              </div>
              <div className="mt-1 text-sm font-semibold text-ink group-hover:text-accent">
                {prev.title}
              </div>
            </Link>
          ) : (
            <div />
          )}

          {next ? (
            <Link
              href={`/docs/${next.slugPath}`}
              className="group rounded-lg border border-line bg-surface p-4 text-right transition-colors hover:border-line-strong hover:bg-raised"
            >
              <div className="inline-flex items-center justify-end gap-1 font-mono text-xs text-ink-muted">
                <span>Next</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
              <div className="mt-1 text-sm font-semibold text-ink group-hover:text-accent">
                {next.title}
              </div>
            </Link>
          ) : null}
        </nav>
      </article>

      {/* Desktop Live Scroll-Spy Table of Contents */}
      <aside className="hidden xl:col-span-3 xl:block">
        <DocsTableOfContents
          items={doc.sections.map((s) => ({ id: s.id, heading: s.heading }))}
        />
      </aside>
    </div>
  );
}
