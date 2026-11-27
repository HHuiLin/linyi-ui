"use client";

import * as React from "react";
import { motion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { SPRING_SNAPPY } from "@/lib/motion";

const MODES = [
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
    detail: "5 层光学液态玻璃 + 弹簧动效",
    rows: ["暖宣纸 / 暖曜石双主题", "1px 细描边同心圆角", "键盘焦点完整"],
  },
] as const;

export interface HeroSplitProps {
  onPrimaryAction?: () => void;
  onSecondaryAction?: () => void;
  compact?: boolean;
  className?: string;
}

export function HeroSplit({
  onPrimaryAction,
  onSecondaryAction,
  compact = false,
  className,
}: HeroSplitProps) {
  const uid = React.useId();
  const [mode, setMode] = React.useState<"api" | "ui">("api");
  const [feedback, setFeedback] = React.useState<string | null>(null);
  const active = MODES.find((m) => m.id === mode) ?? MODES[0];

  const handlePrimary = () => {
    onPrimaryAction?.();
    setMode("api");
    setFeedback("已切换至 CLI 快速接入示例");
    window.setTimeout(() => setFeedback(null), 2000);
  };

  const handleSecondary = () => {
    onSecondaryAction?.();
    setMode("ui");
    setFeedback("已展开界面规范摘要");
    window.setTimeout(() => setFeedback(null), 2000);
  };

  if (compact) {
    return (
      <div className={cn("w-full max-w-[260px] rounded-well border border-line bg-surface p-3 grid grid-cols-12 gap-2 items-center", className)}>
        <div className="col-span-7 space-y-1.5">
          <div className="text-[11px] font-semibold leading-tight text-fg">
            统一界面与代理工作流
          </div>
          <div className="flex gap-1">
            <span className="h-4 px-2 rounded-pill bg-accent text-accent-fg text-[8px] inline-flex items-center">
              开始使用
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
    <div className={cn("w-full max-w-3xl rounded-panel border border-line bg-surface p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center", className)}>
      <div className="md:col-span-6 space-y-4">
        <div className="inline-flex items-center gap-2 font-mono-num text-[11px] text-fg-secondary">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          <span>v2.6 · 92 个源码组件</span>
        </div>

        <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight leading-tight text-fg">
          面向现代 Web 与 AI 应用的组件体系
        </h3>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={handlePrimary}
            className="lg-btn lg-accent btn-beam h-control-md px-5 text-xs"
          >
            <span>开始使用</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={handleSecondary}
            className="ui-btn ui-btn-default h-control-md px-4 text-xs"
          >
            <span>查看文档</span>
          </button>
          {feedback && (
            <span className="font-mono-num text-[11px] text-accent">{feedback}</span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3 pt-3 border-t border-line">
          {[
            { v: "92", k: "独立源码" },
            { v: "0", k: "运行时锁定" },
            { v: "MIT", k: "基础开源" },
          ].map((s) => (
            <div key={s.k}>
              <div className="font-mono-num text-sm font-semibold text-fg">{s.v}</div>
              <div className="text-[11px] text-fg-muted">{s.k}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="md:col-span-6 rounded-well border border-line-well bg-well p-3 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center rounded-pill border border-line bg-surface p-0.5 text-[11px]">
            {MODES.map((m) => {
              const isAct = m.id === mode;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={cn(
                    "relative rounded-pill px-3 py-1 cursor-pointer transition-colors",
                    isAct ? "text-fg font-medium" : "text-fg-secondary"
                  )}
                >
                  {isAct && (
                    <motion.span
                      layoutId={`hero-split-mode-${uid}`}
                      transition={SPRING_SNAPPY}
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
          className="rounded-[10px] p-4 space-y-2.5 text-xs"
          style={{ background: "#141412", color: "#F3F1EC" }}
        >
          <div className="font-mono-num text-[11px] opacity-65">{active.detail}</div>
          <ul className="space-y-1.5">
            {active.rows.map((row) => (
              <li key={row} className="flex items-center gap-2 text-[11px] opacity-90">
                <Check className="h-3 w-3 text-accent flex-shrink-0" />
                <span>{row}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
