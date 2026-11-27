"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { SPRING_SMOOTH } from "@/lib/motion";

export type ToastTone = "accent" | "success" | "warning";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone?: ToastTone;
  timestamp?: string;
}

const TONE_DOT: Record<ToastTone, string> = {
  accent: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
};

export interface ToastStackProps {
  items: ToastItem[];
  onDismiss?: (id: string) => void;
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  compact?: boolean;
  className?: string;
}

export function ToastStack({
  items,
  onDismiss,
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  compact = false,
  className,
}: ToastStackProps) {
  const [internalExpanded, setInternalExpanded] = React.useState(defaultExpanded);
  const isExpanded = expanded ?? internalExpanded;

  const setExpanded = (next: boolean) => {
    if (expanded === undefined) {
      setInternalExpanded(next);
    }
    onExpandedChange?.(next);
  };

  const visible = items.slice(0, 4);
  const rowStep = compact ? 38 : 48;
  const collapsedOffset = compact ? 9 : 10;
  const baseCardHeight = compact ? 36 : 44;

  const containerHeight =
    visible.length === 0
      ? baseCardHeight
      : isExpanded
        ? (visible.length - 1) * rowStep + baseCardHeight
        : baseCardHeight + Math.min(visible.length - 1, 2) * collapsedOffset;

  return (
    <div
      role="region"
      aria-label="通知堆叠"
      tabIndex={0}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      onFocus={() => setExpanded(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setExpanded(false);
        }
      }}
      onClick={() => setExpanded(!isExpanded)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setExpanded(!isExpanded);
        } else if (e.key === "Escape") {
          setExpanded(false);
        }
      }}
      className={cn(
        "relative select-none cursor-pointer rounded-well transition-[height] duration-200",
        compact ? "w-52" : "w-72",
        className
      )}
      style={{ height: containerHeight }}
    >
      <AnimatePresence initial={false}>
        {visible.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={SPRING_SMOOTH}
            className="flex h-full w-full items-center justify-center rounded-well border border-dashed border-line-strong bg-surface/60 text-xs text-fg-muted"
          >
            暂无通知
          </motion.div>
        ) : (
          visible.map((item, i) => {
            const tone = item.tone ?? "accent";
            const collapsedScale = Math.max(0.86, 1 - i * 0.055);
            const collapsedOpacity = i > 2 ? 0 : Math.max(0.45, 1 - i * 0.24);

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: -12, scale: 0.94 }}
                animate={{
                  y: isExpanded ? i * rowStep : Math.min(i, 2) * collapsedOffset,
                  scale: isExpanded ? 1 : collapsedScale,
                  opacity: isExpanded ? 1 : collapsedOpacity,
                }}
                exit={{ opacity: 0, x: 20, scale: 0.94 }}
                transition={SPRING_SMOOTH}
                className={cn(
                  "absolute inset-x-0 flex items-center justify-between gap-2 rounded-well border border-line-strong bg-surface shadow-panel",
                  compact ? "h-9 px-3 text-[11px]" : "h-11 px-3.5 text-xs"
                )}
                style={{ zIndex: visible.length - i }}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={cn(
                      "h-1.5 w-1.5 flex-shrink-0 rounded-full",
                      TONE_DOT[tone]
                    )}
                  />
                  <span className="truncate font-medium text-fg">{item.title}</span>
                </div>

                <div className="flex flex-shrink-0 items-center gap-1.5">
                  {!compact && item.timestamp && !isExpanded && (
                    <span className="font-mono-num text-[10px] text-fg-muted">
                      {item.timestamp}
                    </span>
                  )}

                  {isExpanded && onDismiss && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDismiss(item.id);
                      }}
                      aria-label={`关闭：${item.title}`}
                      className="inline-flex h-5 w-5 items-center justify-center rounded-pill text-fg-muted transition-colors hover:bg-well hover:text-fg cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })
        )}
      </AnimatePresence>
    </div>
  );
}
