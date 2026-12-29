import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  ENGINE_BASELINE,
  REPO_ACTIONS_URL,
  REPO_ISSUES_URL,
  REPO_RELEASES_URL,
  REPO_SECURITY_ADVISORY_URL,
  REPO_URL,
} from "@/lib/constants";
import { BrandMark } from "./BrandMark";

export function SiteFooter() {
  return (
    <footer className="border-t border-line-subtle bg-surface">
      <div className="mx-auto max-w-[1260px] px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5 text-ink">
              <BrandMark className="h-7 w-7" />
              <span
                translate="no"
                className="font-display text-base font-semibold tracking-tight"
              >
                Aether Engine
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-secondary">
              Modular, cross-platform Rust game engine and dockable editor built
              on <code className="font-mono text-xs text-ink">wgpu</code>.
              Open-source under the MIT License and engineered for local-first
              workflows.
            </p>
            <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-line-subtle pt-4 font-mono text-[11px]">
              <div>
                <dt className="text-ink-muted">Rust</dt>
                <dd className="mt-0.5 tabular-nums text-ink">
                  {ENGINE_BASELINE.rustVersion}
                </dd>
              </div>
              <div>
                <dt className="text-ink-muted">Graphics</dt>
                <dd className="mt-0.5 text-ink">wgpu 30</dd>
              </div>
              <div>
                <dt className="text-ink-muted">License</dt>
                <dd className="mt-0.5 text-ink">{ENGINE_BASELINE.license}</dd>
              </div>
            </dl>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8">
            <div>
              <h2 className="text-xs font-semibold text-ink">Engine</h2>
              <ul className="mt-3 space-y-2.5 text-sm text-ink-secondary">
                <li>
                  <Link href="/features" className="hover:text-ink">
                    Capabilities & Crates
                  </Link>
                </li>
                <li>
                  <Link href="/workflows" className="hover:text-ink">
                    Interactive Workflows
                  </Link>
                </li>
                <li>
                  <Link href="/download" className="hover:text-ink">
                    Downloads & Source Build
                  </Link>
                </li>
                <li>
                  <Link href="/releases" className="hover:text-ink">
                    Releases & Changelog
                  </Link>
                </li>
                <li>
                  <Link
                    href="/docs/troubleshooting/known-limitations"
                    className="hover:text-ink"
                  >
                    v0.1.0 Known Limitations
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold text-ink">Documentation</h2>
              <ul className="mt-3 space-y-2.5 text-sm text-ink-secondary">
                <li>
                  <Link
                    href="/docs/getting-started/install-and-run"
                    className="hover:text-ink"
                  >
                    Install & Run
                  </Link>
                </li>
                <li>
                  <Link href="/docs/editor/3d-studio" className="hover:text-ink">
                    3D Studio (aether_dcc)
                  </Link>
                </li>
                <li>
                  <Link
                    href="/docs/rendering/tiers-and-capabilities"
                    className="hover:text-ink"
                  >
                    Renderer Tiers & 3DGS
                  </Link>
                </li>
                <li>
                  <Link
                    href="/docs/automation/native-mcp"
                    className="hover:text-ink"
                  >
                    Native MCP Server
                  </Link>
                </li>
                <li>
                  <Link href="/docs/reference/cli" className="hover:text-ink">
                    Interactive CLI Reference
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xs font-semibold text-ink">
                Source & Governance
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm text-ink-secondary">
                <li>
                  <a
                    href={REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-ink"
                  >
                    <span>GitHub Repository</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href={REPO_ISSUES_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-ink"
                  >
                    <span>Issue Tracker</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <Link href="/contributing" className="hover:text-ink">
                    Contributing Guide
                  </Link>
                </li>
                <li>
                  <Link href="/security" className="hover:text-ink">
                    Security Policy
                  </Link>
                </li>
                <li>
                  <Link href="/license" className="hover:text-ink">
                    MIT License
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-ink">
                    Terms & Local Privacy
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-line-subtle pt-6 text-xs text-ink-muted sm:flex-row sm:items-center">
          <p>
            Copyright (c) 2026 Aether Engine Contributors (colddsam). Runs
            locally; collects no telemetry by default.
          </p>
          <div className="flex flex-wrap items-center gap-4 font-mono">
            <a
              href={REPO_RELEASES_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ink-secondary"
            >
              Releases Feed
            </a>
            <a
              href={REPO_ACTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ink-secondary"
            >
              CI Pipeline
            </a>
            <a
              href={REPO_SECURITY_ADVISORY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ink-secondary"
            >
              Report Vulnerability
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
