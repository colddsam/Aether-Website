import type { Metadata } from "next";
import Link from "next/link";
import { SourceBadgeLink } from "@/components/SourceBadgeLink";

export const metadata: Metadata = {
  title: "MIT License & Third-Party Notices",
  description:
    "Aether Engine MIT open-source license text, user content ownership rights, and third-party dependency licensing notes.",
};

const MIT_LICENSE_TEXT = `MIT License

Copyright (c) 2026 Aether Engine Contributors (colddsam)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.`;

export default function LicensePage() {
  return (
    <div className="mx-auto max-w-[960px] px-4 py-14 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-accent">Open-Source Licensing</p>
          <h1 className="mt-1.5 text-3xl font-semibold tracking-tight text-ink">
            MIT License
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <SourceBadgeLink label="LICENSE" path="LICENSE" />
          <SourceBadgeLink
            label="TERMS_AND_CONDITIONS.md"
            path="TERMS_AND_CONDITIONS.md"
          />
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-md border border-line bg-surface p-5">
          <h2 className="text-sm font-semibold text-ink">
            Commercial & Non-Commercial Games
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
            You may use Aether Engine to create, export, test, and distribute
            commercial or non-commercial games, simulations, and 3D assets
            without engine royalties. You retain intellectual property rights in
            your scenes, scripts, models, textures, audio, and exported builds.
          </p>
        </div>
        <div className="rounded-md border border-amber/35 bg-amber-dim p-5">
          <h2 className="text-sm font-semibold text-amber">
            Third-Party Dependency Caveat
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
            Aether depends on open-source Rust crates and external host
            toolchains (such as <code className="font-mono text-ink">wgpu</code>,{" "}
            <code className="font-mono text-ink">egui</code>,{" "}
            <code className="font-mono text-ink">rhai</code>,{" "}
            <code className="font-mono text-ink">hecs</code>,{" "}
            <code className="font-mono text-ink">zig</code>,{" "}
            <code className="font-mono text-ink">wasm-pack</code>, Android
            SDK/NDK, QEMU, Playwright, and Xcode), as well as any assets you
            import. Each dependency or imported asset retains its own license
            obligations.
          </p>
        </div>
      </div>

      <div className="mt-8 overflow-hidden rounded-md border border-line bg-code">
        <div className="border-b border-line bg-surface px-4 py-2.5 font-mono text-xs text-ink-secondary">
          Verbatim repository LICENSE
        </div>
        <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-ink-secondary">
          {MIT_LICENSE_TEXT}
        </pre>
      </div>

      <p className="mt-6 text-xs text-ink-muted">
        See also{" "}
        <Link href="/terms" className="text-accent hover:underline">
          Terms & Local Privacy
        </Link>{" "}
        and{" "}
        <Link href="/security" className="text-accent hover:underline">
          Security Policy
        </Link>
        .
      </p>
    </div>
  );
}
