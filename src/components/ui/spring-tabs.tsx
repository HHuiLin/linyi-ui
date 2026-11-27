"use client";

import React from "react";
import { motion } from "motion/react";
import { SPRING_SNAPPY } from "@/lib/motion";

export interface SpringTabOption<T extends string> {
  id: T;
  label: string;
  count?: number;
  icon?: React.ReactNode;
}

interface SpringTabsProps<T extends string> {
  layoutId: string;
  options: readonly SpringTabOption<T>[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
  variant?: "pill" | "segmented" | "stacked" | "icon";
  size?: "sm" | "md";
  fullWidth?: boolean;
  className?: string;
}

export function SpringTabs<T extends string>({
  layoutId,
  options,
  value,
  onChange,
  ariaLabel,
  variant = "pill",
  size = "md",
  fullWidth = false,
  className = "",
}: SpringTabsProps<T>) {
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const activeIdx = options.findIndex((o) => o.id === value);

  const handleKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (!options.length) return;
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") {
      nextIdx = (idx + 1) % options.length;
    } else if (e.key === "ArrowLeft") {
      nextIdx = (idx - 1 + options.length) % options.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = options.length - 1;
    }
    if (nextIdx !== null) {
      e.preventDefault();
      onChange(options[nextIdx].id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  const isStacked = variant === "stacked";
  const isSegmented = variant === "segmented";
  const isIconOnly = variant === "icon";

  const outerRadius = isStacked ? "12px" : isSegmented ? "10px" : "9999px";
  const innerRadius = isStacked ? "8px" : isSegmented ? "7px" : "9999px";

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`${fullWidth || isStacked || isSegmented ? "grid w-full" : "inline-flex"} items-center p-[3px] relative ${className}`}
      style={{
        gridTemplateColumns:
          fullWidth || isStacked || isSegmented
            ? `repeat(${options.length}, minmax(0, 1fr))`
            : undefined,
        borderRadius: outerRadius,
        background: "var(--bg-well)",
        border: "1px solid var(--line-subtle)",
        boxShadow: "inset 0 1px 2px rgba(0, 0, 0, 0.035)",
      }}
    >
      {options.map((opt, idx) => {
        const active = idx === activeIdx;
        return (
          <button
            key={opt.id}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            aria-label={opt.label}
            title={isIconOnly ? opt.label : undefined}
            tabIndex={active || (activeIdx === -1 && idx === 0) ? 0 : -1}
            onClick={() => onChange(opt.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={`relative flex items-center justify-center cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] transition-colors hover:text-[var(--fg-primary)] ${
              isStacked
                ? "min-h-[50px] px-1 py-1.5 text-[11px]"
                : isSegmented
                ? "min-h-[30px] px-2 py-1 text-[11px]"
                : isIconOnly
                ? "w-8 h-8"
                : size === "sm"
                ? "min-h-[30px] px-3 py-1 text-[11px]"
                : "min-h-[34px] px-3.5 py-1.5 text-xs"
            }`}
            style={{
              borderRadius: innerRadius,
              color: active ? "var(--fg-primary)" : "var(--fg-secondary)",
              fontWeight: active ? 500 : 400,
            }}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={SPRING_SNAPPY}
                className="absolute inset-0 pointer-events-none"
                style={{
                  borderRadius: innerRadius,
                  background: "var(--bg-surface)",
                  border: "1px solid var(--line-subtle)",
                  boxShadow: "var(--tab-pill-shadow)",
                }}
              />
            )}
            <span
              className={`relative z-10 flex items-center justify-center leading-none ${
                isStacked ? "flex-col gap-1" : "flex-row gap-1.5"
              }`}
            >
              {opt.icon}
              {!isIconOnly && <span>{opt.label}</span>}
              {typeof opt.count === "number" && (
                <span className="font-mono-num text-[10px] opacity-55">{opt.count}</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
