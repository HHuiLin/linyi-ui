"use client";

import * as React from "react";
import { Check, Copy, ArrowRight } from "lucide-react";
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
  activeId?: string;
  onActiveIdChange?: (id: string) => void;
  variables?: Record<string, string>;
  onVariablesChange?: (vars: Record<string, string>) => void;
  onApply?: (assembled: string, template: PromptTemplate) => void;
  onCopy?: (assembled: string) => void;
  compact?: boolean;
  className?: string;
}

export function PromptLibrary({
  templates = DEFAULT_TEMPLATES,
  activeId: controlledActiveId,
  onActiveIdChange,
  variables: controlledVars,
  onVariablesChange,
  onApply,
  onCopy,
  compact = false,
  className,
}: PromptLibraryProps) {
  const [internalActiveId, setInternalActiveId] = React.useState(templates[0]?.id ?? "");
  const [internalVars, setInternalVars] = React.useState<Record<string, string>>({
    target: "pricing-matrix.tsx",
    tone: "平实简洁",
  });
  const [copied, setCopied] = React.useState(false);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const activeId = controlledActiveId ?? internalActiveId;
  const vars = controlledVars ?? internalVars;
  const current = templates.find((t) => t.id === activeId) ?? templates[0];

  const variableKeys = React.useMemo(() => {
    const matches = Array.from(current.template.matchAll(/\{\{(\w+)\}\}/g)).map((m) => m[1]);
    return Array.from(new Set(matches.length > 0 ? matches : ["target", "tone"]));
  }, [current.template]);

  const assembled = React.useMemo(() => {
    let text = current.template;
    for (const key of variableKeys) {
      text = text.replaceAll(`{{${key}}}`, vars[key] || key);
    }
    return text;
  }, [current.template, variableKeys, vars]);

  const selectTemplate = (id: string) => {
    if (controlledActiveId === undefined) setInternalActiveId(id);
    onActiveIdChange?.(id);
  };

  const updateVar = (key: string, value: string) => {
    const next = { ...vars, [key]: value };
    if (controlledVars === undefined) setInternalVars(next);
    onVariablesChange?.(next);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(assembled);
    } catch {
      // ignore
    }
    onCopy?.(assembled);
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 1400);
  };

  if (compact) {
    return (
      <div
        className={cn(
          "w-full max-w-[260px] rounded-well border border-line bg-surface p-3 space-y-2",
          className
        )}
      >
        <div className="flex items-center gap-1.5 flex-wrap">
          {templates.map((t) => (
            <span
              key={t.id}
              className={cn(
                "rounded-pill px-2 py-0.5 text-[9px] border",
                t.id === current.id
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
    <div
      className={cn(
        "w-full max-w-lg rounded-panel border border-line bg-surface p-4 space-y-4",
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="提示词模板">
        {templates.map((t) => {
          const active = t.id === current.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectTemplate(t.id)}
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {variableKeys.map((key) => (
          <label key={key} className="space-y-1 text-[11px] text-fg-secondary">
            <span className="font-mono-num">{key}</span>
            <input
              type="text"
              value={vars[key] ?? ""}
              onChange={(e) => updateVar(key, e.target.value)}
              className="w-full h-8 rounded-control border border-line-strong bg-well px-2.5 font-mono-num text-xs text-fg outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30"
            />
          </label>
        ))}
      </div>

      <div className="rounded-well border border-line-well bg-well p-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <p className="text-xs leading-relaxed text-fg">{assembled}</p>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {onApply && (
            <button
              type="button"
              onClick={() => onApply(assembled, current)}
              className="ui-btn ui-btn-accent h-8 px-3 text-[11px]"
            >
              <span>填入</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="ui-btn ui-btn-solid h-8 px-3 text-[11px]"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{copied ? "已复制" : "复制"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
