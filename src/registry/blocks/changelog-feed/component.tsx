"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface ReleaseNote {
  version: string;
  date: string;
  type: "新增" | "优化" | "修复";
  title: string;
  items: string[];
}

const RELEASES: ReleaseNote[] = [
  {
    version: "v1.4.0",
    date: "2026-11-26",
    type: "新增",
    title: "扩充 AI 代理与整页区块至 70 个组件",
    items: [
      "新增推理过程树、模型参数切换器、产物分屏与 RAG 检索面板",
      "新增双栏首屏、特性网格、认证面板与工作区设置区块",
    ],
  },
  {
    version: "v1.3.2",
    date: "2026-11-18",
    type: "优化",
    title: "代码查看器语法高亮与无障碍焦点统一",
    items: [
      "零依赖 TSX 语法高亮器与行号展示",
      "全站交互控件对齐 2px 朱砂橙焦点轮廓",
    ],
  },
  {
    version: "v1.3.0",
    date: "2026-11-05",
    type: "修复",
    title: "修正 Safari 下折射透镜画布 DPR 缩放",
    items: [
      "高分屏下自动限制最大像素比至 2.0 降低显存占用",
    ],
  },
];

const FILTERS = ["全部", "新增", "优化", "修复"] as const;

export interface ChangelogFeedProps {
  compact?: boolean;
  className?: string;
}

export function ChangelogFeed({ compact = false, className }: ChangelogFeedProps) {
  const [filter, setFilter] = React.useState<(typeof FILTERS)[number]>("全部");
  const visible = filter === "全部" ? RELEASES : RELEASES.filter((r) => r.type === filter);

  if (compact) {
    return (
      <div className={cn("w-full max-w-[260px] rounded-well border border-line bg-surface p-3 space-y-2", className)}>
        {RELEASES.slice(0, 2).map((r) => (
          <div key={r.version} className="flex items-center justify-between gap-2 text-[10px]">
            <span className="font-mono-num font-semibold text-fg">{r.version}</span>
            <span className="truncate text-fg-secondary flex-1">{r.title}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={cn("w-full max-w-2xl space-y-4", className)}>
      <div role="tablist" aria-label="变更类型筛选" className="flex flex-wrap items-center gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            role="tab"
            aria-selected={filter === f}
            onClick={() => setFilter(f)}
            className={cn(
              "rounded-pill border px-3 py-1 text-xs cursor-pointer transition-colors",
              filter === f
                ? "border-accent-border bg-accent-soft text-accent font-medium"
                : "border-line bg-surface text-fg-secondary hover:border-line-strong"
            )}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {visible.map((rel) => (
          <article
            key={rel.version}
            className="rounded-panel border border-line bg-surface p-4 sm:p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono-num text-xs font-semibold text-fg">{rel.version}</span>
                <span
                  className={cn(
                    "rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium border",
                    rel.type === "新增"
                      ? "border-accent-border bg-accent-soft text-accent"
                      : rel.type === "优化"
                      ? "border-success-border bg-success-soft text-success"
                      : "border-line bg-well text-fg-secondary"
                  )}
                >
                  {rel.type}
                </span>
              </div>
              <span className="font-mono-num text-[11px] text-fg-muted">{rel.date}</span>
            </div>

            <div className="text-xs font-semibold text-fg">{rel.title}</div>

            <ul className="space-y-1.5 pl-4 list-disc text-xs text-fg-secondary">
              {rel.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
