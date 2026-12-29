"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ChevronDown, ChevronRight } from "lucide-react";
import type { DocCategoryGroup } from "@/data/docs";

interface DocsSidebarProps {
  groups: DocCategoryGroup[];
}

interface NavListProps {
  groups: DocCategoryGroup[];
  pathname: string;
  onNavigate?: () => void;
}

function NavList({ groups, pathname, onNavigate }: NavListProps) {
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/docs"
          onClick={onNavigate}
          aria-current={pathname === "/docs" ? "page" : undefined}
          className={`flex items-center gap-2 rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
            pathname === "/docs"
              ? "border border-accent/40 bg-raised text-ink"
              : "text-ink-secondary hover:bg-surface hover:text-ink"
          }`}
        >
          <BookOpen className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          <span>Documentation Home</span>
        </Link>
      </div>

      {groups.map((group) => (
        <div key={group.category}>
          <div className="px-2.5 font-mono text-[11px] font-semibold text-ink-muted">
            {group.category}
          </div>
          <ul className="mt-1.5 space-y-0.5 border-l border-line-subtle pl-2">
            {group.pages.map((page) => {
              const href = `/docs/${page.slugPath}`;
              const active = pathname === href;
              return (
                <li key={page.slugPath}>
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={`block rounded px-2.5 py-1.5 text-xs transition-colors ${
                      active
                        ? "bg-raised font-medium text-accent"
                        : "text-ink-secondary hover:bg-surface hover:text-ink"
                    }`}
                  >
                    {page.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function DocsSidebar({ groups }: DocsSidebarProps) {
  const pathname = usePathname() || "/docs";
  const [mobileOpenForPath, setMobileOpenForPath] = useState<string | null>(
    null
  );
  const mobileOpen = mobileOpenForPath === pathname;

  return (
    <>
      {/* Mobile Collapsible Chapter Switcher */}
      <div className="border-b border-line bg-surface lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpenForPath(mobileOpen ? null : pathname)}
          aria-expanded={mobileOpen}
          aria-controls="docs-mobile-nav"
          className="flex w-full items-center justify-between px-4 py-3 text-left text-xs font-medium text-ink sm:px-6"
        >
          <span className="flex items-center gap-2 font-mono">
            <BookOpen className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>Browse Documentation Chapters (12)</span>
          </span>
          {mobileOpen ? (
            <ChevronDown className="h-4 w-4 text-ink-muted" aria-hidden="true" />
          ) : (
            <ChevronRight
              className="h-4 w-4 text-ink-muted"
              aria-hidden="true"
            />
          )}
        </button>

        {mobileOpen ? (
          <nav
            id="docs-mobile-nav"
            aria-label="Documentation chapters mobile"
            className="border-t border-line-subtle bg-canvas px-4 py-4 sm:px-6"
          >
            <NavList
              groups={groups}
              pathname={pathname}
              onNavigate={() => setMobileOpenForPath(null)}
            />
          </nav>
        ) : null}
      </div>

      {/* Desktop Sticky Left Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">
        <nav
          aria-label="Documentation chapters"
          className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto pr-4 pb-8"
        >
          <NavList groups={groups} pathname={pathname} />
        </nav>
      </aside>
    </>
  );
}
