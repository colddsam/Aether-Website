"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, CornerDownLeft, Search, X } from "lucide-react";
import { DOC_PAGES } from "@/data/docs";
import { searchDocs } from "@/lib/docs-search";

interface DocsSearchModalProps {
  open: boolean;
  onClose: () => void;
}

const DEFAULT_SUGGESTIONS = DOC_PAGES.slice(0, 6).map((page) => ({
  id: page.slugPath,
  href: `/docs/${page.slugPath}`,
  pageTitle: page.title,
  category: page.category,
  sectionHeading: null as string | null,
  snippet: page.summary,
}));

export function DocsSearchModal({ open, onClose }: DocsSearchModalProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!open) return;
    const id = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(id);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const results = useMemo(() => {
    if (!query.trim()) return DEFAULT_SUGGESTIONS;
    return searchDocs(query, 10);
  }, [query]);

  const boundedIndex =
    results.length === 0 ? 0 : Math.min(activeIndex, results.length - 1);

  if (!open) return null;

  function navigateTo(href: string) {
    setQuery("");
    setActiveIndex(0);
    onClose();
    router.push(href);
  }

  function handleInputKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev + 1) % results.length);
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (results.length > 0) {
        setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
      }
    } else if (e.key === "Enter" && results[boundedIndex]) {
      e.preventDefault();
      navigateTo(results[boundedIndex].href);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 p-4 pt-16 sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Search Aether documentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-md border border-line-strong bg-surface shadow-2xl">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Search docs: RenderTier, BMesh, Rhai, --mcp-http, aether test..."
            aria-label="Search published documentation"
            className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close documentation search"
            className="rounded border border-line bg-raised p-1 text-ink-secondary hover:border-line-strong hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          <div className="px-2.5 py-1.5 font-mono text-[11px] text-ink-muted">
            {query.trim()
              ? `${results.length} matching documentation ${
                  results.length === 1 ? "section" : "sections"
                }`
              : "Quick-start documentation chapters"}
          </div>

          {results.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-sm font-medium text-ink">
                No documentation sections matched &ldquo;{query.trim()}&rdquo;.
              </p>
              <p className="mt-1 text-xs text-ink-secondary">
                Try searching for a crate (`aether_render`), command (`aether build`),
                or topic (`Rhai`, `3DGS`, `MCP`, `limitations`).
              </p>
            </div>
          ) : (
            <ul role="listbox" aria-label="Documentation results" className="space-y-1">
              {results.map((item, idx) => {
                const isActive = idx === boundedIndex;
                return (
                  <li key={item.id} role="option" aria-selected={isActive}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => navigateTo(item.href)}
                      className={`flex w-full items-start justify-between gap-3 rounded px-3 py-2.5 text-left transition-colors ${
                        isActive
                          ? "border border-accent/40 bg-raised text-ink"
                          : "border border-transparent text-ink-secondary hover:bg-raised/60"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <BookOpen
                            className="h-3.5 w-3.5 shrink-0 text-accent"
                            aria-hidden="true"
                          />
                          <span className="font-mono text-[11px] text-ink-muted">
                            {item.category}
                          </span>
                          <span className="text-sm font-medium text-ink">
                            {item.pageTitle}
                          </span>
                          {item.sectionHeading ? (
                            <span className="font-mono text-xs text-accent">
                              # {item.sectionHeading}
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-ink-secondary">
                          {item.snippet}
                        </p>
                      </div>
                      <CornerDownLeft
                        className={`mt-1 h-3.5 w-3.5 shrink-0 ${
                          isActive ? "text-accent" : "text-ink-muted/50"
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line-subtle bg-canvas px-4 py-2 font-mono text-[11px] text-ink-muted">
          <span>↑↓ Navigate · Enter Open · Esc Close</span>
          <span>Indexes 12 verified Aether docs pages</span>
        </div>
      </div>
    </div>
  );
}
