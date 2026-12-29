"use client";

import { useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";

interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
}

function highlightLine(line: string, language: string): ReactNode {
  const trimmed = line.trimStart();
  if (
    (language === "sh" && trimmed.startsWith("#")) ||
    ((language === "rust" || language === "wgsl") && trimmed.startsWith("//"))
  ) {
    return <span className="text-ink-muted">{line}</span>;
  }

  if (language === "sh") {
    const tokenPattern =
      /(--[a-zA-Z0-9_-]+(?:=[^\s]+)?|\b(?:cargo|git|cd|rustup|trunk|sudo|apt-get|aether_editor|aether)\b|"[^"]*")/g;
    const parts = line.split(tokenPattern);
    return parts.map((part, index) => {
      if (!part) return null;
      if (part.startsWith("--")) {
        return (
          <span key={index} className="text-accent">
            {part}
          </span>
        );
      }
      if (part.startsWith('"')) {
        return (
          <span key={index} className="text-emerald">
            {part}
          </span>
        );
      }
      if (
        /^(cargo|git|cd|rustup|trunk|sudo|apt-get|aether_editor|aether)$/.test(
          part
        )
      ) {
        return (
          <span key={index} className="font-medium text-ink">
            {part}
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  }

  if (language === "rust" || language === "wgsl") {
    const tokenPattern =
      /(\b(?:fn|let|if|else|for|in|return|this|true|false)\b|"[^"]*"|`[^`]*`|\b\d+(?:\.\d+)?\b)/g;
    const parts = line.split(tokenPattern);
    return parts.map((part, index) => {
      if (!part) return null;
      if (/^(fn|let|if|else|for|in|return|this|true|false)$/.test(part)) {
        return (
          <span key={index} className="text-accent">
            {part}
          </span>
        );
      }
      if (part.startsWith('"') || part.startsWith("`")) {
        return (
          <span key={index} className="text-emerald">
            {part}
          </span>
        );
      }
      if (/^\d+(?:\.\d+)?$/.test(part)) {
        return (
          <span key={index} className="text-amber">
            {part}
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  }

  if (language === "json") {
    const tokenPattern = /("[^"]*"(?=\s*:)|"[^"]*")/g;
    const parts = line.split(tokenPattern);
    return parts.map((part, index) => {
      if (!part) return null;
      if (part.startsWith('"')) {
        const after = line.slice(line.indexOf(part) + part.length).trimStart();
        return (
          <span
            key={index}
            className={after.startsWith(":") ? "text-accent" : "text-emerald"}
          >
            {part}
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  }

  return line;
}

export function CodeBlock({
  code,
  language = "sh",
  title,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = code;
      textarea.setAttribute("readonly", "true");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  }

  const lines = code.replace(/\n$/, "").split("\n");

  return (
    <div className="overflow-hidden rounded-md border border-line bg-code">
      <div className="flex items-center justify-between gap-3 border-b border-line-subtle bg-surface px-3.5 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="rounded bg-raised px-1.5 py-0.5 font-mono text-[11px] text-ink-muted">
            {language}
          </span>
          {title ? (
            <span className="truncate font-mono text-xs text-ink-secondary">
              {title}
            </span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? "Copied code snippet" : "Copy code snippet"}
          className="inline-flex shrink-0 items-center gap-1.5 rounded border border-line bg-raised px-2.5 py-1 font-mono text-xs text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
              <span className="text-emerald">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
        <span className="sr-only" role="status" aria-live="polite">
          {copied ? "Copied code snippet to clipboard" : ""}
        </span>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-ink-secondary">
        <code>
          {lines.map((line, i) => (
            <span key={i} className="block">
              {highlightLine(line, language)}
              {line.length === 0 ? "\u00A0" : null}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
