import { DOC_PAGES, type DocBlock, type DocPage } from "@/data/docs";

export interface DocSearchHit {
  id: string;
  href: string;
  pageTitle: string;
  category: string;
  sectionHeading: string | null;
  snippet: string;
  score: number;
}

interface SearchEntry {
  id: string;
  href: string;
  pageTitle: string;
  category: string;
  sectionHeading: string | null;
  plainText: string;
}

function blockToText(block: DocBlock): string {
  switch (block.type) {
    case "paragraph":
      return block.text;
    case "callout":
      return `${block.title} ${block.text}`;
    case "code":
      return `${block.title ?? ""} ${block.code}`;
    case "list":
      return block.items
        .map((item) => `${item.term ?? ""} ${item.text}`)
        .join(" ");
    case "table":
      return [
        block.caption ?? "",
        block.headers.join(" "),
        ...block.rows.map((r) => r.join(" ")),
      ].join(" ");
  }
}

function buildIndex(pages: DocPage[]): SearchEntry[] {
  const entries: SearchEntry[] = [];
  for (const page of pages) {
    entries.push({
      id: page.slugPath,
      href: `/docs/${page.slugPath}`,
      pageTitle: page.title,
      category: page.category,
      sectionHeading: null,
      plainText: page.summary,
    });

    for (const section of page.sections) {
      const sectionText = section.blocks.map(blockToText).join(" ").replace(/\s+/g, " ").trim();
      entries.push({
        id: `${page.slugPath}#${section.id}`,
        href: `/docs/${page.slugPath}#${section.id}`,
        pageTitle: page.title,
        category: page.category,
        sectionHeading: section.heading,
        plainText: sectionText,
      });
    }
  }
  return entries;
}

const SEARCH_INDEX = buildIndex(DOC_PAGES);

function extractSnippet(text: string, tokens: string[]): string {
  const clean = text.replace(/`/g, "");
  const lower = clean.toLowerCase();
  let firstMatchIndex = -1;
  for (const token of tokens) {
    const idx = lower.indexOf(token);
    if (idx !== -1 && (firstMatchIndex === -1 || idx < firstMatchIndex)) {
      firstMatchIndex = idx;
    }
  }
  if (firstMatchIndex <= 40) {
    return clean.length > 150 ? `${clean.slice(0, 147)}...` : clean;
  }
  const start = Math.max(0, firstMatchIndex - 36);
  const slice = clean.slice(start, start + 148);
  return `${start > 0 ? "..." : ""}${slice}${start + 148 < clean.length ? "..." : ""}`;
}

export function searchDocs(rawQuery: string, limit = 10): DocSearchHit[] {
  const trimmed = rawQuery.trim().toLowerCase();
  if (!trimmed) return [];

  const tokens = trimmed
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
  if (tokens.length === 0) return [];

  const hits: DocSearchHit[] = [];

  for (const entry of SEARCH_INDEX) {
    const titleLower = entry.pageTitle.toLowerCase();
    const headingLower = (entry.sectionHeading ?? "").toLowerCase();
    const bodyLower = entry.plainText.toLowerCase();
    const combined = `${titleLower} ${headingLower} ${bodyLower} ${entry.category.toLowerCase()}`;

    if (!tokens.every((token) => combined.includes(token))) {
      continue;
    }

    let score = 0;
    if (titleLower.includes(trimmed)) score += 60;
    if (headingLower.includes(trimmed)) score += 50;
    if (bodyLower.includes(trimmed)) score += 25;

    for (const token of tokens) {
      if (titleLower.includes(token)) score += 20;
      if (headingLower.includes(token)) score += 16;
      if (bodyLower.includes(token)) score += 6;
    }

    hits.push({
      id: entry.id,
      href: entry.href,
      pageTitle: entry.pageTitle,
      category: entry.category,
      sectionHeading: entry.sectionHeading,
      snippet: extractSnippet(entry.plainText, tokens),
      score,
    });
  }

  return hits
    .sort((a, b) => b.score - a.score || a.href.localeCompare(b.href))
    .slice(0, limit);
}
