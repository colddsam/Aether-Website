import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, ArrowRight, Info } from "lucide-react";
import { CodeBlock } from "@/components/CodeBlock";
import { SourceBadgeLink } from "@/components/SourceBadgeLink";
import {
  DOC_PAGES,
  getDocBySlug,
  getDocNeighbors,
  type DocBlock,
} from "@/data/docs";

interface DocArticleProps {
  params: Promise<{ slug: string[] }>;
}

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
        <p className="text-sm leading-7 text-ink-secondary">
          {renderInlineFormatting(block.text)}
        </p>
      );

    case "list":
      return (
        <ul className="space-y-3 text-sm leading-relaxed text-ink-secondary">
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
        <div className="overflow-hidden rounded-md border border-line bg-surface">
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
              <tbody className="divide-y divide-line-subtle">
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
          className={`rounded-md border p-4 ${
            block.tone === "warning"
              ? "border-amber/40 bg-amber-dim"
              : "border-accent/35 bg-accent-dim"
          }`}
        >
          <div
            className={`flex items-center gap-2 font-mono text-xs font-semibold ${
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
          <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
            {renderInlineFormatting(block.text)}
          </p>
        </div>
      );
  }
}

export default async function DocArticlePage({ params }: DocArticleProps) {
  const { slug } = await params;
  const doc = getDocBySlug(slug);
  if (!doc) {
    notFound();
  }

  const { prev, next } = getDocNeighbors(doc.slugPath);

  return (
    <div className="xl:grid xl:grid-cols-12 xl:gap-8">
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
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-ink-muted">
            <span className="rounded border border-line bg-surface px-2 py-0.5 text-accent">
              v0.1.0
            </span>
            <span>·</span>
            <span>{doc.readingMinutes} min read</span>
          </div>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink">
            {doc.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-ink-secondary">
            {doc.summary}
          </p>

          {/* Source References */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] text-ink-muted">
              Verified source:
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

        {/* Compact Mobile / Tablet Table of Contents */}
        {doc.sections.length > 1 ? (
          <nav
            aria-label="On this page"
            className="mt-6 rounded-md border border-line bg-surface p-3.5 xl:hidden"
          >
            <div className="font-mono text-[11px] font-semibold text-ink-muted">
              On this page
            </div>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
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

        {/* Sections */}
        <div className="mt-8 space-y-10">
          {doc.sections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-24 space-y-4"
            >
              <h2 className="group flex items-center gap-2 text-xl font-semibold tracking-tight text-ink">
                <a
                  href={`#${section.id}`}
                  className="hover:text-accent"
                >
                  {section.heading}
                </a>
              </h2>
              {section.blocks.map((block, idx) => (
                <RenderDocBlock key={idx} block={block} />
              ))}
            </section>
          ))}
        </div>

        {/* Previous / Next Links */}
        <nav
          aria-label="Documentation chapter pagination"
          className="mt-12 grid gap-4 border-t border-line pt-8 sm:grid-cols-2"
        >
          {prev ? (
            <Link
              href={`/docs/${prev.slugPath}`}
              className="group rounded-md border border-line bg-surface p-4 transition-colors hover:border-line-strong hover:bg-raised"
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
              className="group rounded-md border border-line bg-surface p-4 text-right transition-colors hover:border-line-strong hover:bg-raised"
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

      {/* Desktop Sticky Table of Contents */}
      <aside className="hidden xl:col-span-3 xl:block">
        <nav
          aria-label="Table of contents"
          className="sticky top-20 rounded-md border border-line bg-surface p-4"
        >
          <div className="font-mono text-[11px] font-semibold text-ink">
            On this page
          </div>
          <ul className="mt-3 space-y-2 border-l border-line-subtle pl-3 text-xs">
            {doc.sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="block text-ink-secondary transition-colors hover:text-accent"
                >
                  {section.heading}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </div>
  );
}
