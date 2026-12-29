import type { Metadata } from "next";
import Link from "next/link";
import { SourceBadgeLink } from "@/components/SourceBadgeLink";

export const metadata: Metadata = {
  title: "Terms & Local Privacy",
  description:
    "Terms and Conditions of Use and local-first zero-default-telemetry privacy policy for Aether Engine.",
};

const SECTIONS = [
  {
    title: "1. Open-Source License Precedence",
    body: "Aether Engine is made available under the MIT License. In the event of any conflict between these Terms and the MIT License regarding copyright or software distribution rights, the MIT License controls.",
  },
  {
    title: "2. Permitted Use & User-Generated Content",
    body: "You may use Aether Engine to create, export, test, and distribute commercial or non-commercial games, 3D assets, simulations, and interactive applications. You retain all intellectual property rights to the scenes, scripts, 3D models, textures, audio, and exported games you create. You remain responsible for ensuring any third-party content or assets you import comply with their respective licenses.",
  },
  {
    title: "3. Third-Party Dependencies & Store Distribution",
    body: "Aether relies on open-source crates and external toolchains (including Rust, wgpu, egui, rhai, zig, wasm-pack, Android SDK/NDK, QEMU, Playwright, and Xcode), each governed by its own license. Publishing exported games to platforms such as Google Play, the Apple App Store, Steam, or web hosts requires complying with each platform's developer agreements, code-signing rules, and privacy policies.",
  },
  {
    title: "4. Acceptable Use",
    body: "You agree not to use the Software or its automation, MCP, or virtual device capabilities to violate applicable laws, develop or distribute malware or unauthorized surveillance software, or misrepresent modified builds as official Aether Engine releases.",
  },
  {
    title: "5. Local-First Privacy (Zero Default Telemetry)",
    body: "Aether Engine runs locally on your machine and does not collect or transmit telemetry by default. Note that optional test builds explicitly compiled by you with `--telemetry` emit performance metrics locally to the `aether test` harness.",
  },
  {
    title: "6. Warranty Disclaimer & Limitation of Liability",
    body: 'THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED. Experimental workflows—including macOS/iOS export pipelines and virtual device benchmarking—may be incomplete or change between releases. To the maximum extent permitted by law, the authors and maintainers are not liable for any damages or data loss arising from use of the Software.',
  },
] as const;

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-[960px] px-4 py-14 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-xs text-accent">
            Last updated: December 29, 2026
          </p>
          <h1 className="mt-1.5 text-3xl font-semibold tracking-tight text-ink">
            Terms of Use & Privacy Statement
          </h1>
        </div>
        <SourceBadgeLink
          label="TERMS_AND_CONDITIONS.md"
          path="TERMS_AND_CONDITIONS.md"
        />
      </div>

      <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
        Summary and policy text reflecting{" "}
        <code className="font-mono text-ink">TERMS_AND_CONDITIONS.md</code> in
        the official Aether Engine repository.
      </p>

      <div className="mt-8 space-y-4">
        {SECTIONS.map((sec) => (
          <section
            key={sec.title}
            className="rounded-md border border-line bg-surface p-5"
          >
            <h2 className="text-sm font-semibold text-ink">{sec.title}</h2>
            <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
              {sec.body}
            </p>
          </section>
        ))}
      </div>

      <p className="mt-6 text-xs text-ink-muted">
        Review the full{" "}
        <Link href="/license" className="text-accent hover:underline">
          MIT License
        </Link>{" "}
        and{" "}
        <Link href="/security" className="text-accent hover:underline">
          Security Policy
        </Link>{" "}
        for related terms.
      </p>
    </div>
  );
}
