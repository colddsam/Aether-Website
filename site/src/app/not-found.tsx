import Link from "next/link";
import { BookOpen, Download, Home } from "lucide-react";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-[1240px] px-4 py-24 sm:px-6">
      <div className="max-w-xl rounded-md border border-line bg-surface p-8">
        <p className="font-mono text-xs text-amber">HTTP 404 · Route not found</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">
          This page does not exist in the Aether Engine site map.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
          Use the links below to return to the product overview, browse verified
          documentation chapters, or inspect current release downloads.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded bg-accent px-4 py-2 text-xs font-semibold text-accent-ink hover:bg-accent-strong"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Overview</span>
          </Link>
          <Link
            href="/docs"
            className="inline-flex items-center gap-2 rounded border border-line bg-raised px-4 py-2 text-xs font-medium text-ink hover:border-line-strong"
          >
            <BookOpen className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>Documentation</span>
          </Link>
          <Link
            href="/download"
            className="inline-flex items-center gap-2 rounded border border-line bg-raised px-4 py-2 text-xs font-medium text-ink hover:border-line-strong"
          >
            <Download className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>Downloads</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
