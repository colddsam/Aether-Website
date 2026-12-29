"use client";

import { useEffect, useState } from "react";

interface TocItem {
  id: string;
  heading: string;
}

export function DocsTableOfContents({ items }: { items: TocItem[] }) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");

  useEffect(() => {
    if (items.length === 0) return;
    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
            break;
          }
        }
      },
      {
        rootMargin: "-88px 0px -68% 0px",
        threshold: 0,
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <nav
      aria-label="Table of contents"
      className="sticky top-20 space-y-2.5 border-l border-line pl-4"
    >
      <div className="text-xs font-semibold text-ink">On this page</div>
      <ul className="space-y-2 text-xs">
        {items.map((item) => {
          const isCurrent = item.id === activeId;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={isCurrent ? "location" : undefined}
                onClick={() => setActiveId(item.id)}
                className={`block leading-snug transition-colors ${
                  isCurrent
                    ? "font-medium text-accent"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                {item.heading}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
