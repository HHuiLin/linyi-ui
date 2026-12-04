"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, FileText, Globe, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { panelRecipe, SPRING_SNAPPY } from "@/lib/motion";

export interface CitationSource {
  id: string;
  label: string;
  title: string;
  location: string;
  excerpt: string;
  relevance?: string;
  kind?: "file" | "web";
  href?: string;
}

export interface CitationsProps {
  sources: CitationSource[];
  activeId?: string | null;
  defaultActiveId?: string | null;
  onActiveChange?: (id: string | null) => void;
  onSourceOpen?: (source: CitationSource) => void;
  emptyText?: string;
  compact?: boolean;
  className?: string;
}

export function Citations({
  sources,
  activeId: controlledActiveId,
  defaultActiveId,
  onActiveChange,
  onSourceOpen,
  emptyText = "暂无引用来源",
  compact = false,
  className,
}: CitationsProps) {
  const uid = React.useId();
  const reduce = useReducedMotion() ?? false;
  const cardRecipe = panelRecipe(reduce);
  const [uncontrolledActiveId, setUncontrolledActiveId] = React.useState<string | null>(
    defaultActiveId !== undefined ? defaultActiveId : (sources[0]?.id ?? null)
  );

  const activeId = controlledActiveId !== undefined ? controlledActiveId : uncontrolledActiveId;
  const activeSource = sources.find((s) => s.id === activeId) ?? null;

  const selectSource = (id: string | null) => {
    const next = id !== null && id === activeId ? null : id;
    if (controlledActiveId === undefined) setUncontrolledActiveId(next);
    onActiveChange?.(next);
  };

  if (sources.length === 0) {
    return (
      <div
        className={cn(
          "rounded-well border border-line bg-surface-2 px-3 py-2 text-xs text-fg-muted",
          className
        )}
      >
        {emptyText}
      </div>
    );
  }

  return (
    <div className={cn("w-full space-y-2.5", className)}>
      <div
        role="tablist"
        aria-label="引用来源"
        className={cn("flex items-center gap-1.5 flex-wrap", compact && "justify-center")}
      >
        {sources.map((src, idx) => {
          const isSelected = activeId === src.id;
          return (
            <button
              key={src.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => selectSource(src.id)}
              className={cn(
                "relative inline-flex items-center gap-1 rounded-pill font-mono-num cursor-pointer transition-colors",
                compact ? "h-7 px-2.5 text-[10px]" : "h-7 px-3 text-[11px]",
                isSelected ? "text-accent font-medium" : "text-fg-secondary hover:text-fg"
              )}
            >
              {isSelected ? (
                <motion.span
                  layoutId={`citation-pill-${uid}`}
                  transition={reduce ? { duration: 0 } : SPRING_SNAPPY}
                  className="absolute inset-0 rounded-pill bg-accent-soft border border-accent-border pointer-events-none"
                />
              ) : (
                <span className="absolute inset-0 rounded-pill bg-surface border border-line pointer-events-none" />
              )}
              <span className="relative z-10">[{idx + 1}]</span>
              <span className="relative z-10 truncate max-w-[110px]">{src.label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="popLayout" initial={false}>
        {activeSource && (
          <motion.div
            key={activeSource.id}
            role="tabpanel"
            initial={cardRecipe.initial}
            animate={cardRecipe.animate}
            exit={cardRecipe.exit}
            className={cn(
              "rounded-[13px] bg-surface border border-line-strong shadow-panel",
              compact ? "p-2.5 space-y-1.5" : "p-3.5 space-y-2"
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  {activeSource.kind === "web" ? (
                    <Globe className="w-3.5 h-3.5 text-accent flex-shrink-0" aria-hidden="true" />
                  ) : (
                    <FileText
                      className="w-3.5 h-3.5 text-accent flex-shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={cn(
                      "font-medium text-fg truncate",
                      compact ? "text-[11px]" : "text-xs"
                    )}
                  >
                    {activeSource.title}
                  </span>
                </div>
                <div className="font-mono-num text-[10px] text-fg-muted truncate mt-0.5">
                  {activeSource.location}
                </div>
              </div>

              <div className="flex items-center gap-1.5 flex-shrink-0">
                {!compact && activeSource.relevance && (
                  <span className="font-mono-num text-[10px] px-2 py-0.5 rounded-pill bg-accent-soft text-accent border border-accent-border">
                    {activeSource.relevance}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => selectSource(null)}
                  aria-label="收起来源详情"
                  className="w-6 h-6 rounded-pill inline-flex items-center justify-center text-fg-muted hover:text-fg hover:bg-well cursor-pointer transition-colors"
                >
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            </div>

            <p
              className={cn(
                "m-0 text-fg-secondary leading-relaxed",
                compact ? "text-[10px] line-clamp-2" : "text-xs"
              )}
            >
              “{activeSource.excerpt}”
            </p>

            {!compact && (activeSource.href || onSourceOpen) && (
              <div className="pt-1 flex justify-end">
                {activeSource.href ? (
                  <a
                    href={activeSource.href}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => onSourceOpen?.(activeSource)}
                    className="inline-flex items-center gap-1 font-mono-num text-[11px] text-accent hover:underline"
                  >
                    <span>查看原文</span>
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSourceOpen?.(activeSource)}
                    className="inline-flex items-center gap-1 font-mono-num text-[11px] text-accent hover:underline cursor-pointer"
                  >
                    <span>定位原文</span>
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
