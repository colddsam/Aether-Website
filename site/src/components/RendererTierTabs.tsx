"use client";

import { useState } from "react";
import { RENDERER_TIERS } from "@/data/engine-facts";

export function RendererTierTabs() {
  const [selectedTier, setSelectedTier] = useState<number>(2);
  const current =
    RENDERER_TIERS.find((t) => t.tier === selectedTier) ?? RENDERER_TIERS[2];

  function handleKeyDown(e: React.KeyboardEvent, idx: number) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setSelectedTier(RENDERER_TIERS[(idx + 1) % RENDERER_TIERS.length].tier);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setSelectedTier(
        RENDERER_TIERS[
          (idx - 1 + RENDERER_TIERS.length) % RENDERER_TIERS.length
        ].tier
      );
    }
  }

  return (
    <div className="overflow-hidden rounded-md border border-line bg-surface">
      <div
        role="tablist"
        aria-label="Aether wgpu hardware render tiers"
        className="grid grid-cols-3 border-b border-line bg-canvas"
      >
        {RENDERER_TIERS.map((item, idx) => {
          const active = item.tier === selectedTier;
          return (
            <button
              key={item.tier}
              type="button"
              role="tab"
              id={`render-tier-tab-${item.tier}`}
              aria-selected={active}
              aria-controls={`render-tier-panel-${item.tier}`}
              tabIndex={active ? 0 : -1}
              onKeyDown={(e) => handleKeyDown(e, idx)}
              onClick={() => setSelectedTier(item.tier)}
              className={`border-r border-line px-3 py-3 text-left transition-colors last:border-r-0 ${
                active
                  ? "border-b-2 border-b-accent bg-surface text-ink"
                  : "text-ink-secondary hover:bg-surface/50 hover:text-ink"
              }`}
            >
              <div className="font-mono text-xs font-semibold text-accent">
                RenderTier {item.tier}
              </div>
              <div className="mt-0.5 truncate text-xs font-medium">
                {item.tier === 0
                  ? "WebGPU & Integrated"
                  : item.tier === 1
                  ? "Meshlets & VisBuffer"
                  : "LOD, ReSTIR & Fog"}
              </div>
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`render-tier-panel-${current.tier}`}
        aria-labelledby={`render-tier-tab-${current.tier}`}
        className="p-5"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line-subtle pb-3">
          <h3 className="text-base font-semibold text-ink">{current.name}</h3>
          <span className="font-mono text-xs text-ink-muted">
            Auto-detected at wgpu::Device startup · manually overridable
          </span>
        </div>

        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded border border-line-subtle bg-canvas p-3.5">
            <dt className="font-mono text-[11px] text-ink-muted">
              Target Hardware
            </dt>
            <dd className="mt-1 text-sm text-ink">{current.targetHardware}</dd>
          </div>
          <div className="rounded border border-line-subtle bg-canvas p-3.5">
            <dt className="font-mono text-[11px] text-ink-muted">
              wgpu Adapter Requirements
            </dt>
            <dd className="mt-1 text-sm text-ink">{current.gpuRequirements}</dd>
          </div>
          <div className="rounded border border-line-subtle bg-canvas p-3.5">
            <dt className="font-mono text-[11px] text-ink-muted">
              Geometry & Visibility Pipeline
            </dt>
            <dd className="mt-1 text-sm text-ink-secondary">
              {current.geometryPath}
            </dd>
          </div>
          <div className="rounded border border-line-subtle bg-canvas p-3.5">
            <dt className="font-mono text-[11px] text-ink-muted">
              Global Illumination & Volumetrics
            </dt>
            <dd className="mt-1 text-sm text-ink-secondary">
              {current.lightingAndGi}
            </dd>
          </div>
        </dl>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded border border-line-subtle bg-canvas px-3.5 py-2.5 text-xs text-ink-secondary">
          <span>
            <strong className="font-medium text-ink">Post & Hybrid 3DGS:</strong>{" "}
            {current.postAndExtras}
          </span>
          <span className="font-mono text-[11px] text-amber">
            3DGS: base-color unlit (.ply / .splat)
          </span>
        </div>
      </div>
    </div>
  );
}
