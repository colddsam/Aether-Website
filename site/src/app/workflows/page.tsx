import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Download } from "lucide-react";
import { WorkflowStudio } from "@/components/WorkflowStudio";
import { WORKFLOW_BLUEPRINTS } from "@/data/workflows";

export const metadata: Metadata = {
  title: "Interactive Engine & Documentation Workflows",
  description:
    "Explore Aether Engine's architecture through an interactive node workflow canvas: CommandBus & ECS, 3D Studio to WGSL, Tiered wgpu RenderGraph, 60 Hz XPBD & Rhai, .aetherpak Exporter & VM Lab, and local MCP automation.",
};

export default function WorkflowsPage() {
  return (
    <div>
      <section className="border-b border-line-subtle">
        <div className="mx-auto max-w-[1260px] px-4 py-12 sm:px-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                Interactive Engine & Documentation Workflows
              </h1>
              <p className="mt-3 text-base leading-relaxed text-ink-secondary">
                Inspect how data, commands, shaders, physics ticks, and
                automated playtests move through Aether Engine. Drag nodes,
                step or trace live execution signals, inspect verified Rust and
                JSON-RPC payloads, and jump directly into the matching
                documentation section.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/docs"
                className="inline-flex items-center gap-2 rounded border border-line-strong bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:bg-raised"
              >
                <BookOpen className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>All 12 Docs Chapters</span>
              </Link>
              <Link
                href="/download"
                className="inline-flex items-center gap-2 rounded bg-accent px-3.5 py-2 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-strong"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Download or Build</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1260px] px-4 py-10 sm:px-6">
        <Suspense
          fallback={
            <div className="h-[560px] animate-pulse rounded-lg border border-line bg-surface" />
          }
        >
          <WorkflowStudio />
        </Suspense>
      </section>

      {/* Complete Blueprint -> Documentation Index Ledger */}
      <section className="border-t border-line-subtle bg-surface">
        <div className="mx-auto max-w-[1260px] px-4 py-14 sm:px-6">
          <h2 className="text-xl font-semibold tracking-tight text-ink">
            Workflow Blueprints to Documentation Map
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-ink-secondary">
            Every node blueprint above maps directly to verified specification
            files and full chapters in the Aether manual.
          </p>

          <div className="mt-6 divide-y divide-line border-y border-line">
            {WORKFLOW_BLUEPRINTS.map((bp) => (
              <div
                key={bp.id}
                className="flex flex-col justify-between gap-3 py-4 sm:flex-row sm:items-center"
              >
                <div>
                  <Link
                    href={`/workflows?preset=${bp.id}`}
                    className="text-sm font-semibold text-ink hover:text-accent"
                  >
                    {bp.title}
                  </Link>
                  <p className="mt-0.5 text-xs text-ink-secondary">
                    {bp.nodes.length} interactive nodes · {bp.edges.length}{" "}
                    typed signal connections
                  </p>
                </div>
                <Link
                  href={bp.primaryDocHref}
                  className="shrink-0 font-mono text-xs text-accent underline-offset-4 hover:underline"
                >
                  {bp.primaryDocLabel}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
