"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { searchDocs } from "@/lib/docs-search";

export function DocsInlineSearch() {
  const [query, setQuery] = useState("");
  const results = useMemo(() => searchDocs(query, 8), [query]);

  return (
    <div className="relative">
      <div className="flex items-center gap-2.5 rounded-md border border-line-strong bg-canvas px-3.5 py-2.5">
        <Search className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search all 12 Aether docs chapters (e.g. RenderTier, BMesh, Rhai, --mcp-stdio, QEMU)..."
          aria-label="Filter documentation topics"
          className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search query"
            className="rounded p-0.5 text-ink-muted hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {query.trim() ? (
        <div className="mt-2 overflow-hidden rounded-md border border-line-strong bg-surface shadow-lg">
          {results.length === 0 ? (
            <div className="px-4 py-6 text-xs text-ink-secondary">
              No published documentation matched &ldquo;{query.trim()}&rdquo;.
            </div>
          ) : (
            <ul className="divide-y divide-line-subtle">
              {results.map((hit) => (
                <li key={hit.id}>
                  <Link
                    href={hit.href}
                    className="block px-4 py-3 transition-colors hover:bg-raised"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] text-ink-muted">
                        {hit.category}
                      </span>
                      <span className="text-xs font-semibold text-ink">
                        {hit.pageTitle}
                      </span>
                      {hit.sectionHeading ? (
                        <span className="font-mono text-xs text-accent">
                          # {hit.sectionHeading}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-ink-secondary">
                      {hit.snippet}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
