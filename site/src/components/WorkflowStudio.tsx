"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  GripHorizontal,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { CodeBlock } from "./CodeBlock";
import { SourceBadgeLink } from "./SourceBadgeLink";
import {
  WORKFLOW_BLUEPRINTS,
  getWorkflowBlueprint,
  type WorkflowNode,
  type WorkflowNodeKind,
} from "@/data/workflows";

const NODE_WIDTH = 228;
const NODE_HEIGHT = 136;
const CANVAS_WIDTH = 1200;
const CANVAS_HEIGHT = 540;

const KIND_STYLES: Record<
  WorkflowNodeKind,
  { badge: string; dot: string; label: string }
> = {
  trigger: {
    badge: "border-accent/40 bg-accent-dim text-accent",
    dot: "#79D9E8",
    label: "Trigger",
  },
  core: {
    badge: "border-line-strong bg-raised text-ink",
    dot: "#EDF1F5",
    label: "Core",
  },
  gpu: {
    badge: "border-[#4A8EF5]/40 bg-[#4A8EF5]/12 text-[#8AB8FF]",
    dot: "#4A8EF5",
    label: "GPU / WGSL",
  },
  simulation: {
    badge: "border-emerald/40 bg-emerald/12 text-emerald",
    dot: "#6EC47D",
    label: "Simulation",
  },
  guard: {
    badge: "border-amber/40 bg-amber-dim text-amber",
    dot: "#E5A45C",
    label: "Guard / Gate",
  },
  output: {
    badge: "border-accent/50 bg-accent/15 text-accent-strong",
    dot: "#9BE8F4",
    label: "Output",
  },
};

export function WorkflowStudio({
  initialPresetId,
}: {
  initialPresetId?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const presetParam = searchParams.get("preset") ?? initialPresetId;
  const blueprint = useMemo(
    () => getWorkflowBlueprint(presetParam),
    [presetParam]
  );

  const [selectedNodeMap, setSelectedNodeMap] = useState<
    Record<string, string>
  >({});
  const [customPositions, setCustomPositions] = useState<
    Record<string, { x: number; y: number }>
  >({});
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState<number>(1);
  const [isTracing, setIsTracing] = useState<boolean>(false);

  const dragStateRef = useRef<
    | {
        mode: "node";
        nodeKey: string;
        startClientX: number;
        startClientY: number;
        originX: number;
        originY: number;
      }
    | {
        mode: "pan";
        startClientX: number;
        startClientY: number;
        originPanX: number;
        originPanY: number;
      }
    | null
  >(null);

  const selectedNodeId =
    selectedNodeMap[blueprint.id] &&
    blueprint.nodes.some((n) => n.id === selectedNodeMap[blueprint.id])
      ? selectedNodeMap[blueprint.id]
      : blueprint.nodes[0].id;

  const selectedIndex = Math.max(
    0,
    blueprint.nodes.findIndex((n) => n.id === selectedNodeId)
  );
  const activeNode: WorkflowNode =
    blueprint.nodes[selectedIndex] ?? blueprint.nodes[0];

  function selectNode(nodeId: string) {
    setSelectedNodeMap((prev) => ({ ...prev, [blueprint.id]: nodeId }));
  }

  function stepRelative(delta: number) {
    const count = blueprint.nodes.length;
    const nextIdx = (selectedIndex + delta + count) % count;
    selectNode(blueprint.nodes[nextIdx].id);
  }

  useEffect(() => {
    if (!isTracing) return;
    const timer = window.setInterval(() => {
      setSelectedNodeMap((prev) => {
        const currentId = prev[blueprint.id] ?? blueprint.nodes[0].id;
        const currIdx = Math.max(
          0,
          blueprint.nodes.findIndex((n) => n.id === currentId)
        );
        const nextNode = blueprint.nodes[(currIdx + 1) % blueprint.nodes.length];
        return { ...prev, [blueprint.id]: nextNode.id };
      });
    }, 1700);
    return () => window.clearInterval(timer);
  }, [isTracing, blueprint]);

  function selectBlueprint(nextId: string) {
    setIsTracing(false);
    setPan({ x: 0, y: 0 });
    router.replace(`/workflows?preset=${encodeURIComponent(nextId)}`, {
      scroll: false,
    });
  }

  function resetCanvasLayout() {
    setIsTracing(false);
    setPan({ x: 0, y: 0 });
    setZoom(1);
    setCustomPositions((prev) => {
      const next = { ...prev };
      for (const node of blueprint.nodes) {
        delete next[`${blueprint.id}:${node.id}`];
      }
      return next;
    });
  }

  function getNodePosition(node: WorkflowNode): { x: number; y: number } {
    return (
      customPositions[`${blueprint.id}:${node.id}`] ?? { x: node.x, y: node.y }
    );
  }

  function handleCanvasPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest("[data-workflow-node]")) {
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      mode: "pan",
      startClientX: e.clientX,
      startClientY: e.clientY,
      originPanX: pan.x,
      originPanY: pan.y,
    };
  }

  function handleNodePointerDown(
    e: React.PointerEvent<HTMLDivElement>,
    node: WorkflowNode
  ) {
    e.stopPropagation();
    selectNode(node.id);
    const pos = getNodePosition(node);
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      mode: "node",
      nodeKey: `${blueprint.id}:${node.id}`,
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: pos.x,
      originY: pos.y,
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const drag = dragStateRef.current;
    if (!drag) return;
    if (drag.mode === "pan") {
      const dx = e.clientX - drag.startClientX;
      const dy = e.clientY - drag.startClientY;
      setPan({
        x: Math.max(-420, Math.min(420, drag.originPanX + dx)),
        y: Math.max(-260, Math.min(260, drag.originPanY + dy)),
      });
    } else {
      const dx = (e.clientX - drag.startClientX) / zoom;
      const dy = (e.clientY - drag.startClientY) / zoom;
      const clampedX = Math.max(
        12,
        Math.min(CANVAS_WIDTH - NODE_WIDTH - 12, Math.round(drag.originX + dx))
      );
      const clampedY = Math.max(
        12,
        Math.min(CANVAS_HEIGHT - NODE_HEIGHT - 12, Math.round(drag.originY + dy))
      );
      setCustomPositions((prev) => ({
        ...prev,
        [drag.nodeKey]: { x: clampedX, y: clampedY },
      }));
    }
  }

  function handlePointerUp() {
    dragStateRef.current = null;
  }

  const incomingEdges = blueprint.edges.filter((e) => e.to === activeNode.id);
  const outgoingEdges = blueprint.edges.filter((e) => e.from === activeNode.id);

  return (
    <div className="space-y-6">
      {/* 1. Blueprint Selector Strip */}
      <div
        role="tablist"
        aria-label="Aether Engine architecture workflow blueprints"
        className="flex flex-wrap gap-2 border-b border-line pb-4"
      >
        {WORKFLOW_BLUEPRINTS.map((bp, idx) => {
          const active = bp.id === blueprint.id;
          return (
            <button
              key={bp.id}
              type="button"
              role="tab"
              id={`wf-tab-${bp.id}`}
              aria-selected={active}
              aria-controls={`wf-panel-${bp.id}`}
              tabIndex={active ? 0 : -1}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") {
                  e.preventDefault();
                  selectBlueprint(
                    WORKFLOW_BLUEPRINTS[(idx + 1) % WORKFLOW_BLUEPRINTS.length]
                      .id
                  );
                } else if (e.key === "ArrowLeft") {
                  e.preventDefault();
                  selectBlueprint(
                    WORKFLOW_BLUEPRINTS[
                      (idx - 1 + WORKFLOW_BLUEPRINTS.length) %
                        WORKFLOW_BLUEPRINTS.length
                    ].id
                  );
                }
              }}
              onClick={() => selectBlueprint(bp.id)}
              className={`min-h-[38px] rounded border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "border-accent bg-accent text-accent-ink font-semibold"
                  : "border-line bg-surface text-ink-secondary hover:border-line-strong hover:bg-raised hover:text-ink"
              }`}
            >
              {bp.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Active Blueprint Summary & Controls */}
      <div
        role="tabpanel"
        id={`wf-panel-${blueprint.id}`}
        aria-labelledby={`wf-tab-${blueprint.id}`}
        className="space-y-5"
      >
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-semibold tracking-tight text-ink">
              {blueprint.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
              {blueprint.summary}
            </p>
          </div>

          {/* Execution Tracer & Zoom Toolbar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsTracing((prev) => !prev)}
              aria-pressed={isTracing}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded border px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                isTracing
                  ? "border-amber bg-amber-dim text-amber"
                  : "border-accent/50 bg-accent-dim text-accent hover:bg-accent hover:text-accent-ink"
              }`}
            >
              {isTracing ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pause Trace</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Trace Signal</span>
                </>
              )}
            </button>

            <div className="inline-flex items-center rounded border border-line bg-surface">
              <button
                type="button"
                onClick={() => {
                  setIsTracing(false);
                  stepRelative(-1);
                }}
                aria-label="Select previous workflow node"
                className="inline-flex h-9 w-9 items-center justify-center text-ink-secondary hover:bg-raised hover:text-ink"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="border-x border-line px-2.5 font-mono text-xs tabular-nums text-ink-secondary">
                Node {selectedIndex + 1}/{blueprint.nodes.length}
              </span>
              <button
                type="button"
                onClick={() => {
                  setIsTracing(false);
                  stepRelative(1);
                }}
                aria-label="Select next workflow node"
                className="inline-flex h-9 w-9 items-center justify-center text-ink-secondary hover:bg-raised hover:text-ink"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="hidden items-center rounded border border-line bg-surface sm:inline-flex">
              <button
                type="button"
                onClick={() =>
                  setZoom((z) => Math.max(0.7, Number((z - 0.1).toFixed(2))))
                }
                aria-label="Zoom out workflow canvas"
                className="inline-flex h-9 w-9 items-center justify-center text-ink-secondary hover:bg-raised hover:text-ink"
              >
                <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="border-x border-line px-2 font-mono text-[11px] tabular-nums text-ink-muted">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() =>
                  setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))
                }
                aria-label="Zoom in workflow canvas"
                className="inline-flex h-9 w-9 items-center justify-center text-ink-secondary hover:bg-raised hover:text-ink"
              >
                <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={resetCanvasLayout}
              aria-label="Reset node positions and canvas zoom"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-line bg-surface px-3 py-1.5 font-mono text-xs text-ink-secondary hover:border-line-strong hover:bg-raised hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Accessible Quick-Jump Node Strip (Touch & Keyboard Alternative to Drag/Pan) */}
        <div
          aria-label="Quick select workflow nodes"
          className="flex gap-1.5 overflow-x-auto pb-1"
        >
          {blueprint.nodes.map((node, i) => {
            const isSel = node.id === activeNode.id;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => {
                  setIsTracing(false);
                  selectNode(node.id);
                }}
                aria-pressed={isSel}
                className={`inline-flex min-h-[36px] shrink-0 items-center gap-2 rounded border px-3 py-1 font-mono text-xs transition-colors ${
                  isSel
                    ? "border-accent bg-raised text-ink"
                    : "border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
                }`}
              >
                <span className="tabular-nums text-ink-muted">{i + 1}.</span>
                <span>{node.title}</span>
              </button>
            );
          })}
        </div>

        {/* 2. Interactive n8n-Style Dot-Matrix Node Graph Canvas */}
        <div className="overflow-hidden rounded-lg border border-line-strong bg-node-canvas">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface/90 px-4 py-2 font-mono text-[11px] text-ink-muted">
            <span>
              Drag any node to rearrange · Drag background to pan · Click a node
              to inspect its documentation & data contract
            </span>
            <span className="text-accent" role="status" aria-live="polite">
              Active: {activeNode.title} ({activeNode.crateName})
            </span>
          </div>

          {/* Scrollable on small viewports, free pan/zoom on desktop */}
          <div
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative h-[450px] w-full overflow-auto select-none sm:h-[548px] sm:overflow-hidden"
          >
            <div
              style={{
                width: `${CANVAS_WIDTH}px`,
                height: `${CANVAS_HEIGHT}px`,
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                transformOrigin: "0 0",
              }}
              className="relative"
            >
              {/* SVG Cubic Bezier Connection Wires */}
              <svg
                width={CANVAS_WIDTH}
                height={CANVAS_HEIGHT}
                viewBox={`0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`}
                className="pointer-events-none absolute inset-0"
                aria-hidden="true"
              >
                {blueprint.edges.map((edge) => {
                  const sourceNode = blueprint.nodes.find(
                    (n) => n.id === edge.from
                  );
                  const targetNode = blueprint.nodes.find(
                    (n) => n.id === edge.to
                  );
                  if (!sourceNode || !targetNode) return null;

                  const fromPos = getNodePosition(sourceNode);
                  const toPos = getNodePosition(targetNode);

                  const startX = fromPos.x + NODE_WIDTH;
                  const startY = fromPos.y + NODE_HEIGHT / 2;
                  const endX = toPos.x;
                  const endY = toPos.y + NODE_HEIGHT / 2;
                  const deltaX = Math.max(64, Math.abs(endX - startX) * 0.48);

                  const pathD = `M ${startX} ${startY} C ${startX + deltaX} ${startY}, ${
                    endX - deltaX
                  } ${endY}, ${endX} ${endY}`;

                  const midX = (startX + endX) / 2;
                  const midY = (startY + endY) / 2;
                  const isEdgeHighlighted =
                    edge.from === activeNode.id || edge.to === activeNode.id;

                  return (
                    <g key={edge.id}>
                      {/* Base Wire */}
                      <path
                        d={pathD}
                        fill="none"
                        stroke={isEdgeHighlighted ? "#38556A" : "#24303D"}
                        strokeWidth={isEdgeHighlighted ? 2.25 : 1.75}
                      />
                      {/* Animated Signal Flow Wire */}
                      {isEdgeHighlighted ? (
                        <path
                          d={pathD}
                          fill="none"
                          stroke="#79D9E8"
                          strokeWidth={2.25}
                          className="animate-workflow-signal"
                        />
                      ) : null}
                      {/* Output & Input Port Terminals */}
                      <circle
                        cx={startX}
                        cy={startY}
                        r={4}
                        fill={isEdgeHighlighted ? "#79D9E8" : "#38495C"}
                      />
                      <circle
                        cx={endX}
                        cy={endY}
                        r={4}
                        fill={isEdgeHighlighted ? "#79D9E8" : "#38495C"}
                      />
                      {/* Edge Data-Type Badge */}
                      <rect
                        x={midX - 42}
                        y={midY - 10}
                        width={84}
                        height={20}
                        rx={4}
                        fill="#0F141A"
                        stroke={isEdgeHighlighted ? "#79D9E8" : "#25313E"}
                        strokeWidth={1}
                      />
                      <text
                        x={midX}
                        y={midY + 3.5}
                        textAnchor="middle"
                        fill={isEdgeHighlighted ? "#EDF1F5" : "#9BA9B6"}
                        fontSize="10"
                        fontFamily="var(--font-jetbrains-mono), monospace"
                      >
                        {edge.label}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Hardware / n8n-Style Interactive Node Cards */}
              {blueprint.nodes.map((node) => {
                const pos = getNodePosition(node);
                const isSelected = node.id === activeNode.id;
                const kindMeta = KIND_STYLES[node.kind];

                return (
                  <div
                    key={node.id}
                    data-workflow-node={node.id}
                    onPointerDown={(e) => handleNodePointerDown(e, node)}
                    style={{
                      width: `${NODE_WIDTH}px`,
                      height: `${NODE_HEIGHT}px`,
                      transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
                    }}
                    className={`absolute left-0 top-0 flex flex-col justify-between rounded-lg border p-3 transition-colors ${
                      isSelected
                        ? "border-accent bg-raised shadow-[0_10px_28px_rgba(0,0,0,0.55)]"
                        : "border-line bg-surface/95 hover:border-line-strong hover:bg-raised/85"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium ${kindMeta.badge}`}
                        >
                          <span
                            style={{ backgroundColor: kindMeta.dot }}
                            className="h-1.5 w-1.5 rounded-full"
                          />
                          <span>{kindMeta.label}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[10px] text-ink-muted">
                          <span>{node.crateName}</span>
                          <GripHorizontal
                            className="h-3 w-3 opacity-60"
                            aria-hidden="true"
                          />
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => selectNode(node.id)}
                        className="mt-2 block w-full text-left"
                      >
                        <div className="truncate text-[13px] font-semibold text-ink">
                          {node.title}
                        </div>
                        <div className="truncate font-mono text-[11px] text-ink-muted">
                          {node.subtitle}
                        </div>
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-line-subtle pt-2 font-mono text-[10px] text-ink-secondary">
                      <span className="truncate">
                        {node.inputs[0] ? `in: ${node.inputs[0]}` : "entry"}
                      </span>
                      <span className="truncate text-accent">
                        {node.outputs[0] ? `out: ${node.outputs[0]}` : "sink"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3. Node Inspector & Documentation Bridge */}
        <div className="grid gap-6 rounded-lg border border-line bg-surface p-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`rounded border px-2 py-0.5 font-mono text-xs font-medium ${
                    KIND_STYLES[activeNode.kind].badge
                  }`}
                >
                  {KIND_STYLES[activeNode.kind].label}
                </span>
                <span className="font-mono text-xs text-ink-muted">
                  {activeNode.crateName}
                </span>
              </div>
              <SourceBadgeLink
                label={activeNode.sourceLabel}
                path={activeNode.sourcePath}
              />
            </div>

            <div>
              <h3 className="text-xl font-semibold text-ink">
                {activeNode.title}
              </h3>
              <p className="mt-1.5 text-sm font-medium text-ink">
                {activeNode.summary}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                {activeNode.details}
              </p>
            </div>

            {/* Typed Input / Output Sockets */}
            <div className="grid grid-cols-2 gap-3 border-y border-line-subtle py-3 font-mono text-xs">
              <div>
                <div className="text-[11px] text-ink-muted">Input Ports</div>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {activeNode.inputs.length > 0 ? (
                    activeNode.inputs.map((inp) => (
                      <span
                        key={inp}
                        className="rounded border border-line bg-canvas px-2 py-0.5 text-ink-secondary"
                      >
                        {inp}
                      </span>
                    ))
                  ) : (
                    <span className="text-ink-muted">Root trigger node</span>
                  )}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-ink-muted">Output Ports</div>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {activeNode.outputs.map((out) => (
                    <span
                      key={out}
                      className="rounded border border-accent/35 bg-canvas px-2 py-0.5 text-accent"
                    >
                      {out}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {activeNode.caveat ? (
              <div className="rounded-md border border-amber/40 bg-amber-dim p-3.5 text-xs text-ink-secondary">
                <div className="flex items-center gap-1.5 font-mono font-semibold text-amber">
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>v0.1.0 Disclosure</span>
                </div>
                <p className="mt-1 leading-relaxed">{activeNode.caveat}</p>
              </div>
            ) : null}

            {/* Connected Upstream / Downstream Node Hops + Direct Docs CTA */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {incomingEdges.map((edge) => {
                  const prevNode = blueprint.nodes.find(
                    (n) => n.id === edge.from
                  );
                  if (!prevNode) return null;
                  return (
                    <button
                      key={edge.id}
                      type="button"
                      onClick={() => selectNode(prevNode.id)}
                      className="rounded border border-line bg-canvas px-2.5 py-1 font-mono text-[11px] text-ink-secondary hover:border-line-strong hover:text-ink"
                    >
                      ← {prevNode.title}
                    </button>
                  );
                })}
                {outgoingEdges.map((edge) => {
                  const nextNode = blueprint.nodes.find(
                    (n) => n.id === edge.to
                  );
                  if (!nextNode) return null;
                  return (
                    <button
                      key={edge.id}
                      type="button"
                      onClick={() => selectNode(nextNode.id)}
                      className="rounded border border-line bg-canvas px-2.5 py-1 font-mono text-[11px] text-accent hover:border-accent/60"
                    >
                      → {nextNode.title}
                    </button>
                  );
                })}
              </div>

              <Link
                href={activeNode.docHref}
                className="inline-flex items-center gap-2 rounded bg-accent px-3.5 py-2 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-strong"
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Docs: {activeNode.docLabel}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <CodeBlock
              title={activeNode.payloadTitle}
              language={activeNode.payloadLanguage}
              code={activeNode.payloadCode}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
