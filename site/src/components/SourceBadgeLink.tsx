import { ArrowUpRight, FileCode2 } from "lucide-react";
import { repoBlobUrl, repoTreeUrl } from "@/lib/constants";

interface SourceBadgeLinkProps {
  label: string;
  path: string;
  isDirectory?: boolean;
}

export function SourceBadgeLink({
  label,
  path,
  isDirectory = false,
}: SourceBadgeLinkProps) {
  const isDir = isDirectory || path.endsWith("/") || !path.split("/").pop()?.includes(".");
  const href = isDir && path !== "LICENSE" ? repoTreeUrl(path) : repoBlobUrl(path);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 rounded border border-line bg-surface px-2.5 py-1 font-mono text-xs text-ink-secondary transition-colors hover:border-line-strong hover:bg-raised hover:text-ink"
    >
      <FileCode2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
      <span>{label}</span>
      <ArrowUpRight className="h-3 w-3 text-ink-muted" aria-hidden="true" />
    </a>
  );
}
