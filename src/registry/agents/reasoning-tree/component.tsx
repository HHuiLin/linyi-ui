"use client";

import * as React from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronRight, CheckCircle2, Loader2, Circle } from "lucide-react";
import { cn } from "@/lib/cn";
import { SPRING_SMOOTH } from "@/lib/motion";

export interface ReasoningStep {
  id: string;
  title: string;
  duration: string;
  status: "done" | "running" | "pending";
  details: string[];
}

export interface ReasoningTreeProps {
  steps?: ReasoningStep[];
  compact?: boolean;
  className?: string;
}

const DEFAULT_STEPS: ReasoningStep[] = [
  {
    id: "s1",
    title: "读取工作区目录与组件索引",
    duration: "0.4s",
    status: "done",
    details: [
      "扫描 src/registry 下 70 个组件元数据",
      "匹配 @base-ui/react 与 Tailwind v4 变量定义",
    ],
  },
  {
    id: "s2",
    title: "核对设计规范与文案约束",
    duration: "0.6s",
    status: "done",
    details: [
      "确认暖宣纸白 / 暖曜石黑双主题对比度",
      "移除非必要英文眉标与重复说明段落",
    ],
  },
  {
    id: "s3",
    title: "生成独立源码与 Registry JSON",
    duration: "1.1s",
    status: "running",
    details: [
      "重写消费端导入路径为 @/components/linyi/*",
      "同步写入 public/r/registry.json",
    ],
  },
];

export function ReasoningTree({
  steps = DEFAULT_STEPS,
  compact = false,
  className,
}: ReasoningTreeProps) {
  const [expanded, setExpanded] = React.useState<Record<string, boolean>>({
    [steps[0]?.id ?? "s1"]: true,
    [steps[2]?.id ?? "s3"]: true,
  });

  const allOpen = steps.every((s) => expanded[s.id]);

  const toggleAll = () => {
    const next: Record<string, boolean> = {};
    for (const s of steps) next[s.id] = !allOpen;
    setExpanded(next);
  };

  if (compact) {
    return (
      <div className={cn("w-full max-w-[260px] rounded-well border border-line bg-surface p-3 space-y-2", className)}>
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-medium text-fg">推理步骤</span>
          <span className="font-mono-num text-fg-muted">{steps.length} 步 · 2.1s</span>
        </div>
        <div className="space-y-1.5">
          {steps.map((s) => (
            <div key={s.id} className="flex items-center justify-between gap-2 text-[10px]">
              <span className="flex items-center gap-1.5 truncate text-fg-secondary">
                {s.status === "done" ? (
                  <CheckCircle2 className="h-3 w-3 flex-shrink-0 text-success" />
                ) : s.status === "running" ? (
                  <Loader2 className="h-3 w-3 flex-shrink-0 text-accent animate-spin" />
                ) : (
                  <Circle className="h-3 w-3 flex-shrink-0 text-fg-muted" />
                )}
                <span className="truncate">{s.title}</span>
              </span>
              <span className="font-mono-num text-fg-muted flex-shrink-0">{s.duration}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("w-full max-w-lg rounded-panel border border-line bg-surface p-4 space-y-3", className)}>
      <div className="flex items-center justify-between pb-2.5 border-b border-line">
        <div className="flex items-center gap-2 text-xs font-semibold text-fg">
          <span>推理过程</span>
          <span className="font-mono-num text-[11px] font-normal text-fg-muted">
            {steps.length} 步
          </span>
        </div>
        <button
          type="button"
          onClick={toggleAll}
          className="text-[11px] text-fg-secondary hover:text-fg cursor-pointer transition-colors"
        >
          {allOpen ? "全部收起" : "全部展开"}
        </button>
      </div>

      <div className="space-y-1.5">
        {steps.map((step) => {
          const open = Boolean(expanded[step.id]);
          return (
            <div key={step.id} className="rounded-[12px] border border-line-well bg-surface-2 overflow-hidden">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setExpanded((prev) => ({ ...prev, [step.id]: !open }))}
                className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left text-xs cursor-pointer hover:bg-well/50 transition-colors"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <ChevronRight
                    className={cn(
                      "h-3.5 w-3.5 text-fg-muted transition-transform flex-shrink-0",
                      open && "rotate-90"
                    )}
                  />
                  {step.status === "done" ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-success flex-shrink-0" />
                  ) : step.status === "running" ? (
                    <Loader2 className="h-3.5 w-3.5 text-accent animate-spin flex-shrink-0" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 text-fg-muted flex-shrink-0" />
                  )}
                  <span className="font-medium text-fg truncate">{step.title}</span>
                </span>
                <span className="font-mono-num text-[11px] text-fg-muted flex-shrink-0">
                  {step.duration}
                </span>
              </button>

              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={SPRING_SMOOTH}
                    className="overflow-hidden"
                  >
                    <ul className="ml-6 mr-3 mb-3 pl-3 border-l border-line space-y-1.5 text-[11px] text-fg-secondary">
                      {step.details.map((d) => (
                        <li key={d} className="leading-relaxed">
                          {d}
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}
