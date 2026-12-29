"use client";

import { useMemo, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { CodeBlock } from "./CodeBlock";
import {
  GAME_EXPORT_TARGETS,
  VM_DEVICE_PROFILES,
} from "@/data/engine-facts";

type BuilderMode = "build" | "test" | "editor";

export function CliCommandBuilder({
  defaultMode = "build",
}: {
  defaultMode?: BuilderMode;
}) {
  const [mode, setMode] = useState<BuilderMode>(defaultMode);

  // Build state (verified against apps/aether_cli/src/lib.rs)
  const [targetId, setTargetId] = useState<string>("windows-x64");
  const [isRelease, setIsRelease] = useState<boolean>(true);
  const [withTelemetry, setWithTelemetry] = useState<boolean>(false);
  const [title, setTitle] = useState<string>("Coin Hunt");
  const [gameVersion, setGameVersion] = useState<string>("0.1.0");
  const [appId, setAppId] = useState<string>("com.example.coinhunt");
  const [scenePath, setScenePath] = useState<string>(
    "examples/coin_hunt.aether"
  );

  // Test state
  const [selectedProfiles, setSelectedProfiles] = useState<string[]>([
    "web-desktop-webgpu",
  ]);
  const [seconds, setSeconds] = useState<number>(20);
  const [saveScreenshots, setSaveScreenshots] = useState<boolean>(true);

  // Editor state
  const [editorTransport, setEditorTransport] = useState<
    "native" | "mcp-http" | "mcp-stdio" | "webgpu"
  >("native");
  const [mcpPort, setMcpPort] = useState<number>(7878);

  const selectedTarget =
    GAME_EXPORT_TARGETS.find((t) => t.id === targetId) ??
    GAME_EXPORT_TARGETS[0];

  function toggleProfile(id: string) {
    setSelectedProfiles((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((p) => p !== id) : prev;
      }
      return [...prev, id];
    });
  }

  const generated = useMemo(() => {
    const cleanScene = scenePath.trim() || "examples/coin_hunt.aether";

    if (mode === "build") {
      const args = [
        "cargo run --release --bin aether -- build",
        `--target ${targetId}`,
      ];
      if (isRelease) args.push("--release");
      if (withTelemetry) args.push("--telemetry");
      if (title.trim()) args.push(`--title "${title.trim()}"`);
      if (gameVersion.trim())
        args.push(`--game-version ${gameVersion.trim()}`);
      if (
        (targetId === "android-apk" || targetId === "ios-project") &&
        appId.trim()
      ) {
        args.push(`--app-id ${appId.trim()}`);
      }
      args.push(cleanScene);
      return {
        title: `Standalone export (${targetId})`,
        language: "sh" as const,
        code: args.join(" \\\n  "),
      };
    }

    if (mode === "test") {
      const args = ["cargo run --release --bin aether -- test"];
      for (const prof of selectedProfiles) {
        args.push(`--profile ${prof}`);
      }
      args.push(`--seconds ${Math.max(1, Math.min(600, seconds))}`);
      if (saveScreenshots) args.push("--screenshots ./lab-captures");
      args.push(cleanScene);
      return {
        title: "Automated virtual device soak test",
        language: "sh" as const,
        code: args.join(" \\\n  "),
      };
    }

    if (editorTransport === "webgpu") {
      return {
        title: "Browser WebGPU editor via Trunk",
        language: "sh" as const,
        code: `cd apps/aether_editor\ntrunk serve --release`,
      };
    }

    if (editorTransport === "mcp-stdio") {
      return {
        title: "MCP client stdio configuration",
        language: "json" as const,
        code: JSON.stringify(
          {
            mcpServers: {
              aether: {
                command: "aether_editor",
                args: ["--mcp-stdio", cleanScene],
              },
            },
          },
          null,
          2
        ),
      };
    }

    if (editorTransport === "mcp-http") {
      const flag =
        mcpPort === 7878 ? "--mcp-http" : `--mcp-http=${mcpPort || 7878}`;
      return {
        title: `Loopback HTTP MCP (http://127.0.0.1:${mcpPort || 7878}/mcp)`,
        language: "sh" as const,
        code: `cargo run --release -p aether_editor -- ${flag} ${cleanScene}`,
      };
    }

    return {
      title: "Launch native desktop editor",
      language: "sh" as const,
      code: `cargo run --release -p aether_editor -- ${cleanScene}`,
    };
  }, [
    mode,
    targetId,
    isRelease,
    withTelemetry,
    title,
    gameVersion,
    appId,
    scenePath,
    selectedProfiles,
    seconds,
    saveScreenshots,
    editorTransport,
    mcpPort,
  ]);

  return (
    <div className="overflow-hidden rounded-lg border border-line-strong bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-canvas px-4 py-3">
        <div className="font-display text-sm font-semibold text-ink">
          Interactive Command & Pipeline Composer
        </div>
        <div
          role="tablist"
          aria-label="CLI command mode"
          className="flex flex-wrap gap-1.5"
        >
          {(
            [
              { id: "build", label: "aether build" },
              { id: "test", label: "aether test" },
              { id: "editor", label: "aether_editor" },
            ] as const
          ).map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(tab.id)}
                className={`rounded px-3 py-1 font-mono text-xs transition-colors ${
                  active
                    ? "bg-accent font-semibold text-accent-ink"
                    : "border border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 p-5 lg:grid-cols-12">
        {/* Controls Column */}
        <div className="space-y-4 lg:col-span-6">
          <div>
            <label
              htmlFor="cli-scene-input"
              className="block font-mono text-xs text-ink-secondary"
            >
              Scene Path (.aether)
            </label>
            <input
              id="cli-scene-input"
              name="scenePath"
              type="text"
              autoComplete="off"
              spellCheck={false}
              value={scenePath}
              onChange={(e) => setScenePath(e.target.value)}
              placeholder="examples/coin_hunt.aether…"
              className="mt-1.5 w-full rounded border border-line bg-canvas px-3 py-2 font-mono text-xs text-ink focus:border-accent focus:outline-none"
            />
          </div>

          {mode === "build" ? (
            <>
              <div>
                <label
                  htmlFor="cli-target-select"
                  className="block font-mono text-xs text-ink-secondary"
                >
                  Export Platform (--target)
                </label>
                <select
                  id="cli-target-select"
                  name="target"
                  value={targetId}
                  onChange={(e) => setTargetId(e.target.value)}
                  className="mt-1.5 w-full rounded border border-line bg-canvas px-3 py-2 font-mono text-xs text-ink focus:border-accent focus:outline-none"
                >
                  {GAME_EXPORT_TARGETS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.id} — {t.label} ({t.outputFormat})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="cli-title-input"
                    className="block font-mono text-xs text-ink-secondary"
                  >
                    Game Title (--title)
                  </label>
                  <input
                    id="cli-title-input"
                    name="gameTitle"
                    type="text"
                    autoComplete="off"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Coin Hunt…"
                    className="mt-1.5 w-full rounded border border-line bg-canvas px-3 py-1.5 text-xs text-ink focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cli-version-input"
                    className="block font-mono text-xs text-ink-secondary"
                  >
                    Version (--game-version)
                  </label>
                  <input
                    id="cli-version-input"
                    name="gameVersion"
                    type="text"
                    autoComplete="off"
                    spellCheck={false}
                    value={gameVersion}
                    onChange={(e) => setGameVersion(e.target.value)}
                    placeholder="0.1.0…"
                    className="mt-1.5 w-full rounded border border-line bg-canvas px-3 py-1.5 font-mono text-xs tabular-nums text-ink focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              {targetId === "android-apk" || targetId === "ios-project" ? (
                <div>
                  <label
                    htmlFor="cli-appid-input"
                    className="block font-mono text-xs text-ink-secondary"
                  >
                    Mobile Bundle ID (--app-id)
                  </label>
                  <input
                    id="cli-appid-input"
                    name="appId"
                    type="text"
                    autoComplete="off"
                    spellCheck={false}
                    value={appId}
                    onChange={(e) => setAppId(e.target.value)}
                    placeholder="com.example.game…"
                    className="mt-1.5 w-full rounded border border-line bg-canvas px-3 py-1.5 font-mono text-xs text-ink focus:border-accent focus:outline-none"
                  />
                </div>
              ) : null}

              <div className="flex flex-wrap gap-4 pt-1 text-xs">
                <label className="inline-flex cursor-pointer items-center gap-2 text-ink">
                  <input
                    type="checkbox"
                    checked={isRelease}
                    onChange={(e) => setIsRelease(e.target.checked)}
                    className="accent-accent"
                  />
                  <span>--release (optimized player binary)</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-ink-secondary">
                  <input
                    type="checkbox"
                    checked={withTelemetry}
                    onChange={(e) => setWithTelemetry(e.target.checked)}
                    className="accent-accent"
                  />
                  <span>--telemetry (JSON-line metrics)</span>
                </label>
              </div>
            </>
          ) : null}

          {mode === "test" ? (
            <>
              <div>
                <div className="font-mono text-xs text-ink-secondary">
                  Virtual Device Profiles (--profile, repeatable)
                </div>
                <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                  {VM_DEVICE_PROFILES.map((prof) => {
                    const checked = selectedProfiles.includes(prof.id);
                    return (
                      <label
                        key={prof.id}
                        className={`flex cursor-pointer items-center gap-2 rounded border px-2.5 py-2 font-mono text-xs transition-colors ${
                          checked
                            ? "border-accent bg-raised text-ink"
                            : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleProfile(prof.id)}
                          className="accent-accent"
                        />
                        <span className="truncate">{prof.id}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 items-end gap-4">
                <div>
                  <label
                    htmlFor="cli-seconds-input"
                    className="block font-mono text-xs tabular-nums text-ink-secondary"
                  >
                    Soak Duration (--seconds: {seconds}s)
                  </label>
                  <input
                    id="cli-seconds-input"
                    name="seconds"
                    type="range"
                    min={5}
                    max={120}
                    step={5}
                    value={seconds}
                    onChange={(e) => setSeconds(Number(e.target.value))}
                    className="mt-2 w-full accent-accent"
                  />
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 pb-1 text-xs text-ink">
                  <input
                    type="checkbox"
                    checked={saveScreenshots}
                    onChange={(e) => setSaveScreenshots(e.target.checked)}
                    className="accent-accent"
                  />
                  <span>--screenshots ./lab-captures</span>
                </label>
              </div>
            </>
          ) : null}

          {mode === "editor" ? (
            <>
              <div>
                <div className="font-mono text-xs text-ink-secondary">
                  Editor Runtime & MCP Transport
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: "native", label: "Native Desktop" },
                      { id: "mcp-stdio", label: "MCP over stdio" },
                      { id: "mcp-http", label: "MCP Loopback HTTP" },
                      { id: "webgpu", label: "Browser WebGPU" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setEditorTransport(opt.id)}
                      aria-pressed={editorTransport === opt.id}
                      className={`rounded border px-3 py-2 text-left text-xs font-medium transition-colors ${
                        editorTransport === opt.id
                          ? "border-accent bg-raised text-ink"
                          : "border-line bg-canvas text-ink-secondary hover:border-line-strong hover:text-ink"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {editorTransport === "mcp-http" ? (
                <div>
                  <label
                    htmlFor="cli-mcp-port"
                    className="block font-mono text-xs text-ink-secondary"
                  >
                    Loopback Port (127.0.0.1:PORT/mcp)
                  </label>
                  <input
                    id="cli-mcp-port"
                    name="mcpPort"
                    type="number"
                    inputMode="numeric"
                    min={1024}
                    max={65535}
                    value={mcpPort}
                    onChange={(e) => setMcpPort(Number(e.target.value))}
                    className="mt-1.5 w-36 rounded border border-line bg-canvas px-3 py-1.5 font-mono text-xs tabular-nums text-ink focus:border-accent focus:outline-none"
                  />
                </div>
              ) : null}
            </>
          ) : null}
        </div>

        {/* Live Output & Diagnostics Column */}
        <div className="space-y-4 lg:col-span-6">
          <CodeBlock
            title={generated.title}
            language={generated.language}
            code={generated.code}
          />

          {mode === "build" ? (
            <div className="space-y-2.5 border-t border-line-subtle pt-3 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-ink-muted">Required Host Tools:</span>
                <span className="text-right font-mono text-ink">
                  {selectedTarget.hostRequirements}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-ink-muted">Output Artifact:</span>
                <span className="font-mono text-accent">
                  {selectedTarget.outputFormat}
                </span>
              </div>
              {selectedTarget.hasCaveat ? (
                <div className="flex items-start gap-2 rounded border border-amber/35 bg-amber-dim p-3 text-ink-secondary">
                  <AlertTriangle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber"
                    aria-hidden="true"
                  />
                  <span>{selectedTarget.statusNote}</span>
                </div>
              ) : null}
            </div>
          ) : null}

          {mode === "test" ? (
            <div className="space-y-2 border-t border-line-subtle pt-3 text-xs">
              <div className="font-mono text-[11px] text-ink-muted">
                Pass Thresholds for Selected Devices:
              </div>
              {VM_DEVICE_PROFILES.filter((p) =>
                selectedProfiles.includes(p.id)
              ).map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded border border-line bg-canvas px-3 py-2 font-mono text-[11px]"
                >
                  <span className="text-ink">{p.id}</span>
                  <span className="tabular-nums text-accent">
                    {p.thresholds}
                  </span>
                </div>
              ))}
            </div>
          ) : null}

          {mode === "editor" && editorTransport === "mcp-http" ? (
            <div className="rounded border border-amber/35 bg-amber-dim p-3 text-xs text-ink-secondary">
              Loopback security policy: binds strictly to{" "}
              <code className="font-mono text-ink">127.0.0.1</code> and rejects
              HTTP requests carrying an{" "}
              <code className="font-mono text-ink">Origin</code> header (
              <code className="font-mono text-ink">403 Forbidden</code>).
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
