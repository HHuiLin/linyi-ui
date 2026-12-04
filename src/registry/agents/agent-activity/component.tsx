"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown, FilePenLine, FileText, Search, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/cn";
import { EASE_LEAVE, FADE_REDUCED_IN, FADE_REDUCED_OUT, SPRING_SMOOTH } from "@/lib/motion";

export type AgentActivityKind = "read" | "search" | "edit" | "verify";
export type AgentActivityStatus = "done" | "running" | "pending";

export interface AgentActivityStep {
  id: string;
  kind: AgentActivityKind;
  title: string;
  status: AgentActivityStatus;
  duration?: string;
  target?: string;
  detail?: string;
}

export interface AgentActivityProps {
  steps: AgentActivityStep[];
  defaultExpandedId?: string | null;
  compact?: boolean;
  className?: string;
}

const KIND_META: Record<AgentActivityKind, { label: string; icon: React.ComponentType<{ className?: string }> }> = {
  read: { label: "读取", icon: FileText },
  search: { label: "检索", icon: Search },
  edit: { label: "编辑", icon: FilePenLine },
  verify: { label: "校验", icon: ShieldCheck },
};

export function AgentActivity({
  steps,
  defaultExpandedId = null,
  compact = false,
  className,
}: AgentActivityProps) {
  const [expandedId, setExpandedId] = React.useState<string | null>(defaultExpandedId);
  const reduce = useReducedMotion() ?? false;

  const toggle = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <ol className={cn("w-full m-0 p-0 list-none relative", className)}>
      {steps.map((step, idx) => {
        const isLast = idx === steps.length - 1;
        const isExpanded = !compact && expandedId === step.id;
        const hasDetail = Boolean(!compact && (step.detail || step.target));
        const KindIcon = KIND_META[step.kind].icon;

        const dotClass =
          step.status === "done"
            ? "bg-success"
            : step.status === "running"
              ? "bg-accent"
              : "bg-line-strong";

        return (
          <li key={step.id} className={cn("relative pl-6", !isLast && (compact ? "pb-2" : "pb-2.5"))}>
            {/* Vertical connector line */}
            {!isLast && (
              <span
                aria-hidden="true"
                className="absolute left-[7px] top-[18px] bottom-0 w-px bg-line"
              />
            )}

            {/* Status dot on timeline */}
            <span
              aria-hidden="true"
              className="absolute left-[4px] top-[12px] flex w-[7px] h-[7px] items-center justify-center"
            >
              {step.status === "running" && !reduce && (
                <span className="animate-ping motion-reduce:animate-none absolute inline-flex h-full w-full rounded-pill bg-accent opacity-55" />
              )}
              <span className={cn("relative inline-flex w-[7px] h-[7px] rounded-pill", dotClass)} />
            </span>

            <div className="rounded-[11px] bg-surface border border-line shadow-panel overflow-hidden">
              <button
                type="button"
                disabled={!hasDetail}
                aria-expanded={hasDetail ? isExpanded : undefined}
                onClick={() => hasDetail && toggle(step.id)}
                className={cn(
                  "w-full flex items-center justify-between gap-2 text-left transition-colors",
                  compact ? "px-2.5 py-1.5" : "px-3 py-2",
                  hasDetail ? "cursor-pointer hover:bg-surface-2" : "cursor-default"
                )}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <KindIcon className="w-3.5 h-3.5 text-fg-secondary flex-shrink-0" aria-hidden="true" />
                  {!compact && (
                    <span className="px-1.5 py-0.5 rounded-badge bg-well text-fg-muted font-mono-num text-[10px] flex-shrink-0">
                      {KIND_META[step.kind].label}
                    </span>
                  )}
                  <span
                    className={cn(
                      "truncate",
                      compact ? "font-mono-num text-[10px]" : "text-xs",
                      step.status === "pending" ? "text-fg-muted" : "text-fg"
                    )}
                  >
                    {step.title}
                  </span>
                </span>

                <span className="flex items-center gap-1.5 flex-shrink-0">
                  {step.duration && (
                    <span className="font-mono-num text-[10px] text-fg-muted">{step.duration}</span>
                  )}
                  {hasDetail && (
                    <ChevronDown
                      className={cn(
                        "w-3 h-3 text-fg-muted transition-transform duration-200",
                        isExpanded && "rotate-180"
                      )}
                      aria-hidden="true"
                    />
                  )}
                </span>
              </button>

              <AnimatePresence initial={false}>
                {isExpanded && hasDetail && (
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
                    <div className="px-3 pb-2.5 pt-2 border-t border-line bg-surface-2 space-y-1">
                      {step.target && (
                        <div className="font-mono-num text-[10px] text-fg-muted truncate">
                          {step.target}
                        </div>
                      )}
                      {step.detail && (
                        <p className="m-0 text-[11px] text-fg-secondary leading-relaxed">{step.detail}</p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
