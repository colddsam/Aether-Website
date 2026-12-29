import type { Metadata } from "next";
import { ArrowUpRight, ShieldAlert } from "lucide-react";
import { SourceBadgeLink } from "@/components/SourceBadgeLink";
import { REPO_SECURITY_ADVISORY_URL, REPO_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Security Policy & Vulnerability Reporting",
  description:
    "Responsible vulnerability disclosure instructions and operational security boundaries for Aether Engine, MCP loopback HTTP, and game exports.",
};

export default function SecurityPage() {
  return (
    <div className="mx-auto max-w-[960px] space-y-10 px-4 py-14 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">
          Security Policy
        </h1>
        <SourceBadgeLink label="SECURITY.md" path="SECURITY.md" />
      </div>

      <div className="rounded-lg border border-accent/40 bg-surface p-6">
        <div className="flex items-center gap-2 text-sm font-semibold text-accent">
          <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          <span>Reporting a Vulnerability (Do Not Use Public Issues)</span>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
          Please <strong>do not</strong> report security vulnerabilities through
          public GitHub issues. Report them privately through GitHub Security
          Advisories (preferred) or by contacting maintainer{" "}
          <code className="font-mono text-xs text-ink">@colddsam</code> on
          GitHub. We aim to acknowledge reports within{" "}
          <strong>72&nbsp;hours</strong>.
        </p>

        <ul className="mt-4 space-y-1.5 text-xs text-ink-secondary">
          <li>• Clear description of the vulnerability and potential impact.</li>
          <li>
            • Affected crate(s), binary (
            <code className="font-mono text-ink">aether_editor</code>,{" "}
            <code className="font-mono text-ink">aether_runtime</code>,{" "}
            <code className="font-mono text-ink">aether</code>), or CI workflow.
          </li>
          <li>
            • Minimal reproduction steps, proof-of-concept{" "}
            <code className="font-mono text-ink">.aether</code> scene/script, or
            crash trace.
          </li>
          <li>• Host OS, architecture, and Rust toolchain version.</li>
        </ul>

        <div className="mt-5 flex flex-wrap gap-3">
          <a
            href={REPO_SECURITY_ADVISORY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded bg-accent px-4 py-2 text-xs font-semibold text-accent-ink hover:bg-accent-strong"
          >
            <span>Open Private GitHub Security Advisory</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded border border-line bg-raised px-4 py-2 text-xs font-medium text-ink hover:border-line-strong"
          >
            <span>Repository Maintainer (@colddsam)</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-ink">Supported Versions</h2>
        <p className="mt-1 text-xs text-ink-secondary">
          Security fixes are provided for the latest release on the{" "}
          <code className="font-mono text-ink">main</code> branch.
        </p>
        <div className="mt-3 max-w-md border-t border-line">
          <table className="w-full text-left text-xs tabular-nums">
            <thead className="border-b border-line font-mono text-[11px] text-ink-muted">
              <tr>
                <th className="py-2.5 pr-4">Version</th>
                <th className="py-2.5">Supported</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              <tr>
                <td className="py-2.5 pr-4 font-mono text-ink">0.1.x</td>
                <td className="py-2.5 font-mono text-emerald">Yes</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-mono text-ink-muted">
                  &lt; 0.1.0
                </td>
                <td className="py-2.5 font-mono text-ink-muted">No</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-ink">
          Security Architecture & Operational Boundaries
        </h2>
        <dl className="mt-4 divide-y divide-line border-y border-line">
          <div className="py-4">
            <dt className="font-mono text-xs font-semibold text-accent">
              MCP Server (--mcp-http / --mcp-stdio)
            </dt>
            <dd className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
              HTTP MCP is <strong>disabled by default</strong>. When enabled
              with <code className="font-mono text-ink">--mcp-http</code>, it
              binds strictly to loopback (
              <code className="font-mono text-ink">127.0.0.1</code>) and rejects
              requests carrying an{" "}
              <code className="font-mono text-ink">Origin</code> header (
              <code className="font-mono text-ink">403 Forbidden</code>) to
              block browser CSRF and DNS-rebinding attacks. Never expose port{" "}
              <code className="font-mono text-ink">7878</code> to external
              networks without strong authentication.
            </dd>
          </div>
          <div className="py-4">
            <dt className="font-mono text-xs font-semibold text-accent">
              Untrusted Scenes, Scripts & Assets
            </dt>
            <dd className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
              <code className="font-mono text-ink">.aether</code> documents may
              contain executable Rhai scripts, external asset references, and
              embedded Gaussian splat buffers. Only open projects and run
              Play-in-Editor or{" "}
              <code className="font-mono text-ink">aether test</code> on files
              from trusted sources.
            </dd>
          </div>
          <div className="py-4">
            <dt className="font-mono text-xs font-semibold text-accent">
              Exported Builds & Signing Keys
            </dt>
            <dd className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
              Local Android <code className="font-mono text-ink">.apk</code>{" "}
              exports use a debug/testing signature only and are not suitable
              for store release. Never commit release keystores (
              <code className="font-mono text-ink">.jks</code>,{" "}
              <code className="font-mono text-ink">.keystore</code>), Apple
              certificates (<code className="font-mono text-ink">.p12</code>,{" "}
              <code className="font-mono text-ink">.pem</code>), or{" "}
              <code className="font-mono text-ink">.env</code> files.
            </dd>
          </div>
          <div className="py-4">
            <dt className="font-mono text-xs font-semibold text-accent">
              VM Runners & Narrow Unsafe Scope
            </dt>
            <dd className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
              QEMU, Android Emulator, and Playwright runners execute local game
              binaries—run them only on trusted projects.{" "}
              <code className="font-mono text-ink">unsafe</code> Rust blocks are
              isolated to narrow OS/FFI boundaries in{" "}
              <code className="font-mono text-ink">aether_platform</code>,
              Android property queries, and test allocators.
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
