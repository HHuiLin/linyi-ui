"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/cn";

export interface PromptTemplate {
  id: string;
  name: string;
  category: string;
  template: string;
}

const DEFAULT_TEMPLATES: PromptTemplate[] = [
  {
    id: "review",
    name: "代码审查",
    category: "研发",
    template: "检查 {{target}} 中的类型定义与边界条件，按 {{tone}} 语气列出修改清单。",
  },
  {
    id: "component",
    name: "组件生成",
    category: "界面",
    template: "基于 Base UI 生成 {{target}} 组件，保持 1px 描边并以 {{tone}} 风格编写文档。",
  },
  {
    id: "release",
    name: "发版记录",
    category: "交付",
    template: "整理 {{target}} 的变更日志，用 {{tone}} 表达拆分为新增、优化与修复三类。",
  },
];

export interface PromptLibraryProps {
  templates?: PromptTemplate[];
  compact?: boolean;
  className?: string;
}

export function PromptLibrary({
  templates = DEFAULT_TEMPLATES,
  compact = false,
  className,
}: PromptLibraryProps) {
  const [activeId, setActiveId] = React.useState(templates[0].id);
  const [target, setTarget] = React.useState("pricing-matrix.tsx");
  const [tone, setTone] = React.useState("平实简洁");
  const [copied, setCopied] = React.useState(false);

  const current = templates.find((t) => t.id === activeId) ?? templates[0];
  const assembled = current.template
    .replaceAll("{{target}}", target || "目标文件")
    .replaceAll("{{tone}}", tone || "中性");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(assembled);
    } catch {
      // ignore
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  if (compact) {
    return (
      <div className={cn("w-full max-w-[260px] rounded-well border border-line bg-surface p-3 space-y-2", className)}>
        <div className="flex items-center gap-1.5">
          {templates.map((t) => (
            <span
              key={t.id}
              className={cn(
                "rounded-pill px-2 py-0.5 text-[9px] border",
                t.id === activeId
                  ? "border-accent-border bg-accent-soft text-accent"
                  : "border-line bg-surface-2 text-fg-muted"
              )}
            >
              {t.name}
            </span>
          ))}
        </div>
        <div className="text-[10px] text-fg-secondary line-clamp-2 leading-relaxed">
          {assembled}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("w-full max-w-lg rounded-panel border border-line bg-surface p-4 space-y-4", className)}>
      <div className="flex flex-wrap items-center gap-1.5">
        {templates.map((t) => {
          const active = t.id === current.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveId(t.id)}
              className={cn(
                "rounded-pill border px-3 py-1 text-xs cursor-pointer transition-colors",
                active
                  ? "border-accent-border bg-accent-soft text-accent font-medium"
                  : "border-line bg-surface-2 text-fg-secondary hover:border-line-strong"
              )}
            >
              {t.name}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="space-y-1 text-[11px] text-fg-secondary">
          <span>target</span>
          <input
            type="text"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="w-full h-8 rounded-control border border-line-strong bg-well px-2.5 font-mono-num text-xs text-fg outline-none focus:border-accent"
          />
        </label>
        <label className="space-y-1 text-[11px] text-fg-secondary">
          <span>tone</span>
          <input
            type="text"
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            className="w-full h-8 rounded-control border border-line-strong bg-well px-2.5 text-xs text-fg outline-none focus:border-accent"
          />
        </label>
      </div>

      <div className="rounded-well border border-line-well bg-well p-3.5 flex items-start justify-between gap-3">
        <p className="text-xs leading-relaxed text-fg">{assembled}</p>
        <button
          type="button"
          onClick={handleCopy}
          className="ui-btn ui-btn-solid h-8 px-3 text-[11px] flex-shrink-0"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? "已复制" : "复制"}</span>
        </button>
      </div>
    </div>
  );
}
