"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { INSTANT_TRANSITION, SPRING_SNAPPY } from "@/lib/motion";

export interface HeroSplitStat {
  value: string;
  label: string;
}

export interface HeroSplitMode {
  id: string;
  label: string;
  metric: string;
  detail: string;
  rows: string[];
}

export interface HeroSplitProps {
  badge?: string;
  title?: React.ReactNode;
  description?: string;
  primaryLabel?: string;
  secondaryLabel?: string;
  onPrimaryAction?: () => void;
  onSecondaryAction?: () => void;
  stats?: HeroSplitStat[];
  modes?: HeroSplitMode[];
  mode?: string;
  defaultMode?: string;
  onModeChange?: (modeId: string) => void;
  showFeedback?: boolean;
  compact?: boolean;
  className?: string;
}

const DEFAULT_MODES: HeroSplitMode[] = [
  {
    id: "api",
    label: "接口",
    metric: "118ms",
    detail: "POST /v1/agents/run → 200 OK",
    rows: ["请求校验通过", "上下文读取 12.4k tokens", "流式输出完成"],
  },
  {
    id: "ui",
    label: "界面",
    metric: "60fps",
    detail: "1px 细描边平面控件 + 薄液态玻璃主按钮",
    rows: ["暖宣纸 / 暖曜石双主题", "1px 细描边同心圆角", "键盘焦点完整"],
  },
];

const DEFAULT_STATS: HeroSplitStat[] = [
  { value: "258", label: "独立源码" },
  { value: "0", label: "运行时锁定" },
  { value: "MIT", label: "基础开源" },
];

export function HeroSplit({
  badge = "v2.6 · 258 个源码组件",
  title = "面向现代 Web 与 AI 应用的组件体系",
  description,
  primaryLabel = "开始使用",
  secondaryLabel = "查看文档",
  onPrimaryAction,
  onSecondaryAction,
  stats = DEFAULT_STATS,
  modes = DEFAULT_MODES,
  mode: controlledMode,
  defaultMode,
  onModeChange,
  showFeedback = true,
  compact = false,
  className,
}: HeroSplitProps) {
  const uid = React.useId();
  const reduce = !!useReducedMotion();
  const [internalMode, setInternalMode] = React.useState<string>(
    defaultMode ?? modes[0]?.id ?? "api"
  );
  const [feedback, setFeedback] = React.useState<string | null>(null);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const currentMode = controlledMode ?? internalMode;
  const active = modes.find((m) => m.id === currentMode) ?? modes[0] ?? DEFAULT_MODES[0];

  const selectMode = (nextId: string) => {
    if (controlledMode === undefined) setInternalMode(nextId);
    onModeChange?.(nextId);
  };

  const triggerFeedback = (msg: string) => {
    if (!showFeedback) return;
    setFeedback(msg);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setFeedback(null), 2000);
  };

  const handlePrimary = () => {
    onPrimaryAction?.();
    if (modes[0]) selectMode(modes[0].id);
    if (!onPrimaryAction) triggerFeedback("已切换至 CLI 快速接入示例");
  };

  const handleSecondary = () => {
    onSecondaryAction?.();
    if (modes[1]) selectMode(modes[1].id);
    if (!onSecondaryAction) triggerFeedback("已展开界面规范摘要");
  };

  if (compact) {
    return (
      <div
        className={cn(
          "w-full max-w-[260px] rounded-well border border-line bg-surface p-3 grid grid-cols-12 gap-2 items-center",
          className
        )}
      >
        <div className="col-span-7 space-y-1.5">
          <div className="text-[11px] font-semibold leading-tight text-fg">
            统一界面与代理工作流
          </div>
          <div className="flex gap-1">
            <span className="h-4 px-2 rounded-pill bg-accent text-accent-fg text-[8px] inline-flex items-center">
              {primaryLabel}
            </span>
            <span className="h-4 px-2 rounded-pill border border-line text-[8px] inline-flex items-center text-fg-secondary">
              文档
            </span>
          </div>
        </div>
        <div className="col-span-5 rounded-[8px] bg-inverse text-fg-inverse p-2 font-mono-num text-[9px] space-y-1">
          <div className="text-accent">{active.metric}</div>
          <div className="opacity-65 truncate">200 OK</div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "w-full max-w-3xl rounded-panel border border-line bg-surface p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center",
        className
      )}
    >
      <div className="md:col-span-6 space-y-4">
        {badge && (
          <div className="inline-flex items-center gap-2 font-mono-num text-[11px] text-fg-secondary">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            <span>{badge}</span>
          </div>
        )}

        <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight leading-tight text-fg">
          {title}
        </h3>

        {description && (
          <p className="text-xs leading-relaxed text-fg-secondary">{description}</p>
        )}

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={handlePrimary}
            className="lg-btn lg-accent btn-beam h-control-md px-5 text-xs"
          >
            <span>{primaryLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleSecondary}
            className="ui-btn ui-btn-default h-control-md px-4 text-xs"
          >
            <span>{secondaryLabel}</span>
          </button>
          {feedback && (
            <span role="status" aria-live="polite" className="font-mono-num text-[11px] text-accent">
              {feedback}
            </span>
          )}
        </div>

        {stats.length > 0 && (
          <div className="grid grid-cols-3 gap-3 pt-3 border-t border-line">
            {stats.map((s) => (
              <div key={s.label}>
                <div className="font-mono-num text-sm font-semibold text-fg">{s.value}</div>
                <div className="text-[11px] text-fg-muted">{s.label}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="md:col-span-6 rounded-well border border-line-well bg-well p-3 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label="预览模式"
            className="inline-flex items-center rounded-pill border border-line bg-surface p-0.5 text-[11px]"
          >
            {modes.map((m) => {
              const isAct = m.id === active.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={isAct}
                  onClick={() => selectMode(m.id)}
                  className={cn(
                    "relative rounded-pill px-3 py-1 cursor-pointer transition-colors",
                    isAct ? "text-fg font-medium" : "text-fg-secondary"
                  )}
                >
                  {isAct && (
                    <motion.span
                      layoutId={`hero-split-mode-${uid}`}
                      transition={reduce ? INSTANT_TRANSITION : SPRING_SNAPPY}
                      className="absolute inset-0 rounded-pill bg-well"
                    />
                  )}
                  <span className="relative z-10">{m.label}</span>
                </button>
              );
            })}
          </div>
          <span className="font-mono-num text-xs font-semibold text-accent">{active.metric}</span>
        </div>

        <div
          role="tabpanel"
          className="rounded-[10px] p-4 space-y-2.5 text-xs"
          style={{ background: "var(--code-surface-bg)", color: "var(--code-surface-fg)" }}
        >
          <div className="font-mono-num text-[11px] opacity-65 break-all">{active.detail}</div>
          <ul className="space-y-1.5">
            {active.rows.map((row) => (
              <li key={row} className="flex items-center gap-2 text-[11px] opacity-90">
                <Check className="h-3 w-3 text-accent flex-shrink-0" aria-hidden="true" />
                <span>{row}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
