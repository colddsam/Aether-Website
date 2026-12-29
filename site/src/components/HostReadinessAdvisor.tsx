"use client";

import { useMemo, useState } from "react";
import { CodeBlock } from "./CodeBlock";

type HostOs = "windows" | "linux" | "macos";

const GOALS = [
  { id: "web-editor", label: "Browser WebGPU Editor (Trunk)" },
  { id: "cross-desktop", label: "Linux / Cross-Desktop Export (zig)" },
  { id: "web-export", label: "WebGPU Game Export (wasm-pack)" },
  { id: "android-export", label: "Android APK Export (cargo-ndk)" },
  { id: "qemu-vm", label: "QEMU Linux VM Soak Lab" },
] as const;

export function HostReadinessAdvisor() {
  const [hostOs, setHostOs] = useState<HostOs>("windows");
  const [selectedGoals, setSelectedGoals] = useState<string[]>([
    "web-editor",
  ]);

  function toggleGoal(id: string) {
    setSelectedGoals((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    );
  }

  const setupCommands = useMemo(() => {
    const lines: string[] = [
      "# 1. Verify Rust 1.95+ (Edition 2024)",
      "rustup update stable",
      "rustc --version",
    ];

    if (hostOs === "linux") {
      lines.push(
        "",
        "# 2. Install native Linux audio, input, windowing & Vulkan headers",
        "sudo apt-get update && sudo apt-get install -y --no-install-recommends \\",
        "  libasound2-dev libudev-dev pkg-config libxkbcommon-dev \\",
        "  libwayland-dev libx11-dev libvulkan-dev"
      );
    } else if (hostOs === "macos") {
      lines.push(
        "",
        "# 2. Ensure Xcode Command Line Tools are installed",
        "xcode-select --install"
      );
    }

    if (
      selectedGoals.includes("web-editor") ||
      selectedGoals.includes("web-export")
    ) {
      lines.push(
        "",
        "# WebAssembly target",
        "rustup target add wasm32-unknown-unknown"
      );
    }
    if (selectedGoals.includes("web-editor")) {
      lines.push("cargo install trunk");
    }
    if (selectedGoals.includes("web-export")) {
      lines.push("cargo install wasm-pack");
    }
    if (selectedGoals.includes("cross-desktop")) {
      lines.push(
        "",
        "# Docker-free cross-compilation & glibc 2.28+ pinning (requires Zig on PATH)",
        "cargo install cargo-zigbuild"
      );
    }
    if (selectedGoals.includes("android-export")) {
      lines.push(
        "",
        "# Android 16 KB page-aligned native build (requires Android SDK, NDK, Java & Gradle)",
        "rustup target add aarch64-linux-android x86_64-linux-android",
        "cargo install cargo-ndk"
      );
    }
    if (selectedGoals.includes("qemu-vm")) {
      lines.push(
        "",
        "# Prepare Debian VM disk image for QEMU Linux soak tests",
        "cargo run --release --bin aether -- prepare-linux"
      );
    }

    return lines.join("\n");
  }, [hostOs, selectedGoals]);

  return (
    <div className="overflow-hidden rounded-lg border border-line-strong bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-canvas px-4 py-3">
        <div className="font-display text-sm font-semibold text-ink">
          Interactive Toolchain Setup Advisor
        </div>
        <div
          role="tablist"
          aria-label="Select your host operating system"
          className="flex gap-1.5"
        >
          {(
            [
              { id: "windows", label: "Windows" },
              { id: "linux", label: "Linux" },
              { id: "macos", label: "macOS" },
            ] as const
          ).map((os) => {
            const active = hostOs === os.id;
            return (
              <button
                key={os.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setHostOs(os.id)}
                className={`rounded px-3 py-1 font-mono text-xs transition-colors ${
                  active
                    ? "bg-accent font-semibold text-accent-ink"
                    : "border border-line bg-surface text-ink-secondary hover:text-ink"
                }`}
              >
                {os.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 p-5 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-5">
          <div className="text-xs font-medium text-ink">
            Select optional workflows to configure:
          </div>
          <div className="space-y-2">
            {GOALS.map((goal) => {
              const checked = selectedGoals.includes(goal.id);
              return (
                <label
                  key={goal.id}
                  className={`flex cursor-pointer items-center gap-2.5 rounded border px-3 py-2 text-xs transition-colors ${
                    checked
                      ? "border-accent bg-raised text-ink"
                      : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleGoal(goal.id)}
                    className="accent-accent"
                  />
                  <span>{goal.label}</span>
                </label>
              );
            })}
          </div>
          {hostOs === "windows" && selectedGoals.includes("qemu-vm") ? (
            <p className="text-xs text-amber">
              Windows note: Enable &ldquo;Windows Hypervisor Platform&rdquo; in
              Windows Features for hardware-accelerated QEMU execution.
            </p>
          ) : null}
        </div>

        <div className="lg:col-span-7">
          <CodeBlock
            title={`Tailored ${hostOs} setup commands`}
            language="sh"
            code={setupCommands}
          />
        </div>
      </div>
    </div>
  );
}
