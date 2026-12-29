"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Download, Menu, Search, Workflow, X } from "lucide-react";
import { REPO_URL } from "@/lib/constants";
import { BrandMark } from "./BrandMark";
import { DocsSearchModal } from "./DocsSearchModal";

const NAV_ITEMS = [
  { href: "/", label: "Overview", exact: true },
  { href: "/features", label: "Features", exact: false },
  { href: "/workflows", label: "Workflows", exact: false },
  { href: "/docs", label: "Docs", exact: false },
  { href: "/releases", label: "Releases", exact: false },
] as const;

export function SiteHeader() {
  const pathname = usePathname() || "/";
  const [mobileOpenForPath, setMobileOpenForPath] = useState<string | null>(
    null
  );
  const [searchOpen, setSearchOpen] = useState(false);

  const mobileOpen = mobileOpenForPath === pathname;

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape" && mobileOpen) {
        setMobileOpenForPath(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  function isActive(href: string, exact: boolean): boolean {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line-subtle bg-canvas/95 backdrop-blur-sm">
        <div className="mx-auto flex h-15 max-w-[1260px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-ink transition-opacity hover:opacity-90"
            >
              <BrandMark className="h-7 w-7" />
              <div className="flex items-baseline gap-2">
                <span
                  translate="no"
                  className="font-display text-[15px] font-semibold tracking-tight"
                >
                  Aether Engine
                </span>
                <span className="hidden rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-ink-muted sm:inline-block">
                  v0.1.0
                </span>
              </div>
            </Link>

            <nav
              aria-label="Primary"
              className="hidden items-center gap-1 md:flex"
            >
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.href, item.exact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-sm transition-colors ${
                      active
                        ? "bg-raised font-medium text-ink"
                        : "text-ink-secondary hover:bg-surface hover:text-ink"
                    }`}
                  >
                    {item.href === "/workflows" ? (
                      <Workflow
                        className="h-3.5 w-3.5 text-accent"
                        aria-hidden="true"
                      />
                    ) : null}
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search documentation (Ctrl+K)"
              className="inline-flex items-center gap-2 rounded border border-line bg-surface px-2.5 py-1.5 text-xs text-ink-secondary transition-colors hover:border-line-strong hover:bg-raised hover:text-ink"
            >
              <Search className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span className="hidden sm:inline">Search docs</span>
              <kbd className="hidden rounded border border-line-subtle bg-canvas px-1.5 py-0.5 font-mono text-[10px] text-ink-muted lg:inline-block">
                Ctrl&nbsp;K
              </kbd>
            </button>

            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1 rounded border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-line-strong hover:bg-raised hover:text-ink sm:inline-flex"
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <Link
              href="/download"
              aria-current={pathname === "/download" ? "page" : undefined}
              className={`inline-flex items-center gap-1.5 rounded px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                pathname === "/download"
                  ? "bg-accent-strong text-accent-ink"
                  : "bg-accent text-accent-ink hover:bg-accent-strong"
              }`}
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download</span>
            </Link>

            <button
              type="button"
              onClick={() =>
                setMobileOpenForPath(mobileOpen ? null : pathname)
              }
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-sheet"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="inline-flex h-9 w-9 items-center justify-center rounded border border-line bg-surface text-ink-secondary transition-colors hover:border-line-strong hover:text-ink md:hidden"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileOpen ? (
          <div
            id="mobile-navigation-sheet"
            className="overscroll-contain border-t border-line bg-surface px-4 py-4 md:hidden"
          >
            <nav aria-label="Mobile" className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.href, item.exact);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpenForPath(null)}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-[44px] items-center rounded px-3 py-2.5 text-sm transition-colors ${
                      active
                        ? "border border-line-strong bg-raised font-medium text-ink"
                        : "text-ink-secondary hover:bg-raised hover:text-ink"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <Link
                href="/download"
                onClick={() => setMobileOpenForPath(null)}
                aria-current={pathname === "/download" ? "page" : undefined}
                className="mt-1 flex min-h-[44px] items-center justify-between rounded bg-accent px-3 py-2.5 text-sm font-semibold text-accent-ink"
              >
                <span>Download Aether</span>
                <Download className="h-4 w-4" aria-hidden="true" />
              </Link>
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-line-subtle pt-3 text-xs">
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[44px] items-center justify-between rounded border border-line bg-canvas px-3 py-2 text-ink-secondary hover:text-ink"
                >
                  <span>GitHub Repository</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <Link
                  href="/docs/troubleshooting/known-limitations"
                  onClick={() => setMobileOpenForPath(null)}
                  className="flex min-h-[44px] items-center justify-between rounded border border-line bg-canvas px-3 py-2 text-ink-secondary hover:text-ink"
                >
                  <span>v0.1.0 Limitations</span>
                </Link>
              </div>
            </nav>
          </div>
        ) : null}
      </header>

      <DocsSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
      />
    </>
  );
}
