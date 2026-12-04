"use client";

import * as React from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { ChevronRight, CheckCircle2, Loader2, Circle, AlertCircle } from "lucide-react";
import { cn } from "@/lib/cn";
import { EASE_LEAVE, FADE_REDUCED_IN, FADE_REDUCED_OUT, SPRING_SMOOTH } from "@/lib/motion";

export type ReasoningStepStatus = "done" | "running" | "pending" | "error";

export interface ReasoningStep {
  id: string;
  title: string;
  duration?: string;
  status: ReasoningStepStatus;
  details: string[];
}

export interface ReasoningTreeProps {
  steps?: ReasoningStep[];
  title?: string;
  totalDuration?: string;
  expandedIds?: string[];
  defaultExpandedIds?: string[];
  onExpandedIdsChange?: (ids: string[]) => void;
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
      "扫描 src/registry 下全部组件元数据",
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

function computeDurationSummary(steps: ReasoningStep[]): string | null {
  let sum = 0;
  let count = 0;
  for (const s of steps) {
    const match = s.duration?.match(/(\d+(?:\.\d+)?)\s*s/i);
    if (match) {
      sum += parseFloat(match[1]);
      count += 1;
    }
  }
  return count > 0 ? `${sum.toFixed(1)}s` : null;
}

export function ReasoningTree({
  steps = DEFAULT_STEPS,
  title = "推理过程",
  totalDuration,
  expandedIds: controlledExpandedIds,
  defaultExpandedIds,
  onExpandedIdsChange,
  compact = false,
  className,
}: ReasoningTreeProps) {
  const [internalExpandedIds, setInternalExpandedIds] = React.useState<string[]>(() => {
    if (defaultExpandedIds !== undefined) return defaultExpandedIds;
    return [steps[0]?.id, steps[2]?.id].filter((id): id is string => Boolean(id));
  });

  const expandedIds = controlledExpandedIds ?? internalExpandedIds;
  const expandedSet = React.useMemo(() => new Set(expandedIds), [expandedIds]);
  const reduce = useReducedMotion() ?? false;

  const updateExpanded = (next: string[]) => {
    if (controlledExpandedIds === undefined) setInternalExpandedIds(next);
    onExpandedIdsChange?.(next);
  };

  const allOpen = steps.length > 0 && steps.every((s) => expandedSet.has(s.id));

  const toggleAll = () => {
    updateExpanded(allOpen ? [] : steps.map((s) => s.id));
  };

  const toggleStep = (id: string) => {
    const next = expandedSet.has(id)
      ? expandedIds.filter((item) => item !== id)
      : [...expandedIds, id];
    updateExpanded(next);
  };

  const durationSummary = totalDuration ?? computeDurationSummary(steps);

  if (compact) {
    return (
      <div
        className={cn(
          "w-full max-w-[260px] rounded-well border border-line bg-surface p-3 space-y-2",
          className
        )}
      >
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-medium text-fg">推理步骤</span>
          <span className="font-mono-num text-fg-muted">
            {steps.length} 步{durationSummary ? ` · ${durationSummary}` : ""}
          </span>
        </div>
        <div className="space-y-1.5">
          {steps.map((s) => (
            <div key={s.id} className="flex items-center justify-between gap-2 text-[10px]">
              <span className="flex items-center gap-1.5 truncate text-fg-secondary">
                {s.status === "done" ? (
                  <CheckCircle2 className="h-3 w-3 flex-shrink-0 text-success" aria-hidden="true" />
                ) : s.status === "running" ? (
                  <Loader2
                    className={cn("h-3 w-3 flex-shrink-0 text-accent", !reduce && "animate-spin motion-reduce:animate-none")}
                    aria-hidden="true"
                  />
                ) : s.status === "error" ? (
                  <AlertCircle className="h-3 w-3 flex-shrink-0 text-danger" aria-hidden="true" />
                ) : (
                  <Circle className="h-3 w-3 flex-shrink-0 text-fg-muted" aria-hidden="true" />
                )}
                <span className="truncate">{s.title}</span>
              </span>
              {s.duration && (
                <span className="font-mono-num text-fg-muted flex-shrink-0">{s.duration}</span>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "w-full max-w-lg rounded-panel border border-line bg-surface p-4 space-y-3",
        className
      )}
    >
      <div className="flex items-center justify-between pb-2.5 border-b border-line">
        <div className="flex items-center gap-2 text-xs font-semibold text-fg">
          <span>{title}</span>
          <span className="font-mono-num text-[11px] font-normal text-fg-muted">
            {steps.length} 步{durationSummary ? ` · ${durationSummary}` : ""}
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
          const open = expandedSet.has(step.id);
          return (
            <div
              key={step.id}
              className="rounded-[12px] border border-line-well bg-surface-2 overflow-hidden"
            >
              <button
                type="button"
                aria-expanded={open}
                onClick={() => toggleStep(step.id)}
                className="w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left text-xs cursor-pointer hover:bg-well/50 transition-colors"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <ChevronRight
                    className={cn(
                      "h-3.5 w-3.5 text-fg-muted transition-transform flex-shrink-0",
                      open && "rotate-90"
                    )}
                    aria-hidden="true"
                  />
                  {step.status === "done" ? (
                    <CheckCircle2
                      className="h-3.5 w-3.5 text-success flex-shrink-0"
                      aria-hidden="true"
                    />
                  ) : step.status === "running" ? (
                    <Loader2
                      className={cn("h-3.5 w-3.5 text-accent flex-shrink-0", !reduce && "animate-spin motion-reduce:animate-none")}
                      aria-hidden="true"
                    />
                  ) : step.status === "error" ? (
                    <AlertCircle
                      className="h-3.5 w-3.5 text-danger flex-shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <Circle
                      className="h-3.5 w-3.5 text-fg-muted flex-shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span className="font-medium text-fg truncate">{step.title}</span>
                </span>
                {step.duration && (
                  <span className="font-mono-num text-[11px] text-fg-muted flex-shrink-0">
                    {step.duration}
                  </span>
                )}
              </button>

              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    animate={
                      reduce
                        ? { opacity: 1, transition: FADE_REDUCED_IN }
                        : { height: "auto", opacity: 1, transition: SPRING_SMOOTH }
                    }
                    exit={
                      reduce
                        ? { opacity: 0, transition: FADE_REDUCED_OUT }
                        : { height: 0, opacity: 0, transition: EASE_LEAVE }
                    }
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
