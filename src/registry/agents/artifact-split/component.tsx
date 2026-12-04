"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { Code2, Eye, Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { SPRING_SNAPPY } from "@/lib/motion";

export interface ArtifactVersion {
  id: string;
  label: string;
  summary: string;
  code: string;
  metric: string;
}

const DEFAULT_VERSIONS: ArtifactVersion[] = [
  {
    id: "v1",
    label: "v1",
    summary: "基础结构",
    metric: "42 行",
    code: `export function MetricPill() {
  return (
    <div className="rounded-pill border px-3 py-1">
      <span>延迟 118ms</span>
    </div>
  );
}`,
  },
  {
    id: "v2",
    label: "v2",
    summary: "加入状态色",
    metric: "56 行",
    code: `export function MetricPill({ ok = true }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-pill border px-3 py-1">
      <span className="h-2 w-2 rounded-full bg-success" />
      <span>延迟 118ms · 正常</span>
    </div>
  );
}`,
  },
];

export type ArtifactSplitView = "preview" | "code";

export interface ArtifactSplitProps {
  title?: string;
  prompt?: string;
  versions?: ArtifactVersion[];
  activeVersionId?: string;
  onVersionChange?: (version: ArtifactVersion) => void;
  view?: ArtifactSplitView;
  defaultView?: ArtifactSplitView;
  onViewChange?: (view: ArtifactSplitView) => void;
  renderPreview?: (version: ArtifactVersion) => React.ReactNode;
  compact?: boolean;
  className?: string;
}

export function ArtifactSplit({
  title = "MetricPill.tsx",
  prompt = "为状态胶囊增加实时健康指示点，并保持 1px 描边。",
  versions = DEFAULT_VERSIONS,
  activeVersionId,
  onVersionChange,
  view: controlledView,
  defaultView = "preview",
  onViewChange,
  renderPreview,
  compact = false,
  className,
}: ArtifactSplitProps) {
  const uid = React.useId();
  const reduce = useReducedMotion() ?? false;
  const [internalView, setInternalView] = React.useState<ArtifactSplitView>(defaultView);
  const [internalVersionId, setInternalVersionId] = React.useState<string>(
    versions[versions.length - 1]?.id ?? ""
  );

  const view = controlledView ?? internalView;
  const currentId = activeVersionId ?? internalVersionId;
  const versionIdx = Math.max(
    0,
    versions.findIndex((v) => v.id === currentId)
  );
  const current = versions[versionIdx] ?? versions[0];

  const handleSelectVersion = (v: ArtifactVersion) => {
    if (activeVersionId === undefined) setInternalVersionId(v.id);
    onVersionChange?.(v);
  };

  const handleViewChange = (next: ArtifactSplitView) => {
    if (controlledView === undefined) setInternalView(next);
    onViewChange?.(next);
  };

  if (compact) {
    return (
      <div
        className={cn(
          "w-full max-w-[260px] rounded-well border border-line bg-surface p-2.5 space-y-2",
          className
        )}
      >
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-medium text-fg">Artifact · {current.label}</span>
          <span className="font-mono-num text-accent">{view === "preview" ? "预览" : "源码"}</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 h-16">
          <div className="rounded-[8px] border border-line-well bg-well/60 p-2 text-[9px] text-fg-secondary">
            已更新状态点样式
          </div>
          <div className="rounded-[8px] border border-line-well bg-surface-2 flex items-center justify-center">
            <span className="inline-flex items-center gap-1 rounded-pill border border-line bg-surface px-2 py-0.5 text-[9px]">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              <span>118ms</span>
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "w-full max-w-2xl rounded-panel border border-line bg-surface overflow-hidden",
        className
      )}
    >
      <div className="px-4 py-2.5 border-b border-line flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xs font-semibold text-fg truncate">{title}</span>
          <div className="inline-flex items-center gap-1" role="tablist" aria-label="产物版本">
            {versions.map((v) => (
              <button
                key={v.id}
                type="button"
                role="tab"
                aria-selected={v.id === current.id}
                onClick={() => handleSelectVersion(v)}
                className={cn(
                  "rounded-pill px-2 py-0.5 font-mono-num text-[10px] cursor-pointer transition-colors border",
                  v.id === current.id
                    ? "border-accent-border bg-accent-soft text-accent"
                    : "border-line bg-surface-2 text-fg-muted hover:text-fg"
                )}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>

        <div
          role="tablist"
          aria-label="视图模式"
          className="inline-flex items-center rounded-pill border border-line bg-well p-0.5 text-[11px]"
        >
          {(
            [
              { id: "preview", label: "预览", icon: Eye },
              { id: "code", label: "源码", icon: Code2 },
            ] as const
          ).map((tab) => {
            const active = view === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleViewChange(tab.id)}
                className={cn(
                  "relative inline-flex items-center gap-1 rounded-pill px-2.5 py-1 cursor-pointer transition-colors",
                  active ? "text-fg font-medium" : "text-fg-secondary"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`artifact-split-view-${uid}`}
                    transition={reduce ? { duration: 0 } : SPRING_SNAPPY}
                    className="absolute inset-0 rounded-pill border border-line bg-surface shadow-panel"
                  />
                )}
                <Icon className="relative z-10 h-3 w-3" aria-hidden="true" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12">
        <div className="sm:col-span-5 p-4 border-b sm:border-b-0 sm:border-r border-line space-y-3 text-xs">
          <div className="rounded-[10px] bg-well p-3 text-fg-secondary leading-relaxed">
            {prompt}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-success">
            <Check className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
            <span>
              已输出 {current.label} · {current.summary}（{current.metric}）
            </span>
          </div>
        </div>

        <div className="sm:col-span-7 p-4 flex items-center justify-center min-h-[180px] bg-canvas">
          {view === "preview" ? (
            renderPreview ? (
              renderPreview(current)
            ) : (
              <div className="inline-flex items-center gap-2 rounded-pill border border-line-strong bg-surface px-4 py-2 text-xs shadow-panel">
                {versionIdx > 0 && <span className="h-2 w-2 rounded-full bg-success" />}
                <span className="font-mono-num text-fg">
                  {versionIdx > 0 ? "延迟 118ms · 正常" : "延迟 118ms"}
                </span>
              </div>
            )
          ) : (
            <pre
              className="w-full rounded-well p-3.5 font-mono-num text-[11px] leading-relaxed overflow-x-auto"
              style={{ background: "var(--code-surface-bg)", color: "var(--code-surface-fg)" }}
            >
              <code>{current.code}</code>
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
