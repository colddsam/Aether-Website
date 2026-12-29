import type { Metadata } from "next";
import { ArrowUpRight, GitPullRequest } from "lucide-react";
import { CodeBlock } from "@/components/CodeBlock";
import { SourceBadgeLink } from "@/components/SourceBadgeLink";
import {
  REPO_ACTIONS_URL,
  REPO_ISSUES_URL,
  REPO_SECURITY_ADVISORY_URL,
  REPO_URL,
} from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contributing to Aether Engine",
  description:
    "How to verify changes locally, respect Aether Engine crate invariants, and contribute via GitHub issues and pull requests.",
};

const VERIFICATION_COMMANDS = `cargo fmt --all -- --check
cargo check --workspace
cargo test --workspace
cargo clippy --workspace --all-targets -- -D warnings
cargo clippy --workspace --target wasm32-unknown-unknown -- -D warnings`;

export default function ContributingPage() {
  return (
    <div className="mx-auto max-w-[960px] space-y-10 px-4 py-14 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-accent">
            Open-Source Development · Rust 1.95+ (Edition 2024)
          </p>
          <h1 className="mt-1.5 text-3xl font-semibold tracking-tight text-ink">
            Contributing to Aether
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <SourceBadgeLink label="ARCHITECTURE.md" path="ARCHITECTURE.md" />
          <SourceBadgeLink
            label="aether-ci.yml"
            path=".github/workflows/aether-ci.yml"
          />
        </div>
      </div>

      {/* Real Repository Channels */}
      <div className="grid gap-4 sm:grid-cols-3">
        <a
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group rounded-md border border-line bg-surface p-5 transition-colors hover:border-line-strong hover:bg-raised"
        >
          <div className="flex items-center justify-between font-mono text-xs text-accent">
            <span>Source Tree</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
          <h2 className="mt-2 text-sm font-semibold text-ink">
            colddsam/Aether
          </h2>
          <p className="mt-1 text-xs text-ink-secondary">
            Fork the Cargo workspace, inspect crate specs, and open pull
            requests against <code className="font-mono text-ink">main</code>.
          </p>
        </a>

        <a
          href={REPO_ISSUES_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group rounded-md border border-line bg-surface p-5 transition-colors hover:border-line-strong hover:bg-raised"
        >
          <div className="flex items-center justify-between font-mono text-xs text-accent">
            <span>Bug Reports</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
          <h2 className="mt-2 text-sm font-semibold text-ink">GitHub Issues</h2>
          <p className="mt-1 text-xs text-ink-secondary">
            Report reproducible engine bugs, renderer adapter issues, or target
            export failures (never security vulnerabilities).
          </p>
        </a>

        <a
          href={REPO_ACTIONS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group rounded-md border border-line bg-surface p-5 transition-colors hover:border-line-strong hover:bg-raised"
        >
          <div className="flex items-center justify-between font-mono text-xs text-accent">
            <span>Continuous Integration</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
          <h2 className="mt-2 text-sm font-semibold text-ink">CI Workflows</h2>
          <p className="mt-1 text-xs text-ink-secondary">
            Every PR runs rustfmt, Clippy (`-D warnings`), Naga WGSL shader
            tests, and `wasm32-unknown-unknown` compilation checks.
          </p>
        </a>
      </div>

      {/* Architectural Rules */}
      <div className="rounded-md border border-line bg-surface p-6">
        <div className="flex items-center gap-2 font-mono text-xs font-semibold text-accent">
          <GitPullRequest className="h-4 w-4" aria-hidden="true" />
          <span>Workspace Engineering Invariants</span>
        </div>
        <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-ink-secondary">
          <li>
            <strong className="text-ink">Strict Crate Modularity:</strong> Keep
            subsystems isolated under <code className="font-mono text-ink">crates/</code>{" "}
            with no circular dependencies, and ensure{" "}
            <code className="font-mono text-ink">apps/aether_runtime</code>{" "}
            never pulls in editor UI, DCC, or MCP crates.
          </li>
          <li>
            <strong className="text-ink">Command-Bus First:</strong> Never
            mutate scene, mesh, or asset state directly from UI widgets. Dispatch
            serializable <code className="font-mono text-ink">EngineCommand</code>{" "}
            records through <code className="font-mono text-ink">aether_core::CommandBus</code>.
          </li>
          <li>
            <strong className="text-ink">Zero Per-Frame Heap Allocations:</strong>{" "}
            Pre-allocate render ring buffers, XPBD physics buffers, and SPSC
            audio queues; never allocate or lock on the real-time audio callback
            thread.
          </li>
          <li>
            <strong className="text-ink">Desktop & WebGPU Parity:</strong>{" "}
            Isolate OS I/O behind <code className="font-mono text-ink">aether_platform</code>{" "}
            so core crates compile cleanly on both native targets and{" "}
            <code className="font-mono text-ink">wasm32-unknown-unknown</code>.
          </li>
        </ul>
      </div>

      {/* Pre-PR Verification Gate */}
      <div>
        <h2 className="mb-3 text-lg font-semibold text-ink">
          Required Local Verification Gate
        </h2>
        <CodeBlock
          title="Run before submitting a pull request"
          language="sh"
          code={VERIFICATION_COMMANDS}
        />
        <p className="mt-3 text-xs text-ink-muted">
          Note: Renderer integration tests require a GPU or software{" "}
          <code className="font-mono text-ink">wgpu</code> adapter. For security
          disclosures, use{" "}
          <a
            href={REPO_SECURITY_ADVISORY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline"
          >
            private GitHub Security Advisories
          </a>
          .
        </p>
      </div>
    </div>
  );
}
