"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

export interface TokenBreakdown {
  input?: number;
  output?: number;
  /** 命中缓存的输入 token */
  cached?: number;
}

/** 12400 → 12.4k，1250000 → 1.25M */
export function formatTokens(n: number) {
  if (n >= 1_000_000) return `${+(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${+(n / 1_000).toFixed(1)}k`;
  return String(Math.round(n));
}

function levelOf(ratio: number) {
  if (ratio >= 0.9) return { bar: "bg-danger", stroke: "var(--color-danger)", text: "text-danger" };
  if (ratio >= 0.7) return { bar: "bg-warning", stroke: "var(--color-warning)", text: "text-warning" };
  return { bar: "bg-accent", stroke: "var(--color-accent)", text: "text-fg" };
}

export const tokenUsageMeterVariants = cva("text-fg", {
  variants: {
    variant: {
      bar: "w-full rounded-well border border-line bg-surface p-3",
      ring: "inline-flex items-center gap-3 rounded-well border border-line bg-surface p-3",
    },
  },
  defaultVariants: { variant: "bar" },
});

export interface TokenUsageMeterProps
  extends Omit<React.ComponentPropsWithRef<"div">, "children">,
    VariantProps<typeof tokenUsageMeterVariants> {
  used: number;
  limit: number;
  breakdown?: TokenBreakdown;
  /** 估算费用 */
  estimatedCost?: number;
  /** 货币符号，默认 ¥ */
  currency?: string;
  label?: string;
}

const SEGMENTS = [
  { key: "input", label: "输入", className: "bg-chart-1" },
  { key: "output", label: "输出", className: "bg-chart-3" },
  { key: "cached", label: "缓存命中", className: "bg-chart-5" },
] as const;

/**
 * 上下文用量表：条形或环形显示已用 / 上限，超过 70% 与 90% 分别变为警示色与危险色。
 * 条形只改 scaleX，环形只改 strokeDashoffset；数字使用等宽字体。
 */
export function TokenUsageMeter({
  used,
  limit,
  breakdown,
  estimatedCost,
  currency = "¥",
  label = "上下文用量",
  variant = "bar",
  className,
  ...props
}: TokenUsageMeterProps) {
  const ratio = limit > 0 ? Math.min(1, used / limit) : 0;
  const level = levelOf(ratio);
  const percent = Math.round(ratio * 100);
  const valueText = `已用 ${formatTokens(used)}，上限 ${formatTokens(limit)}，${percent}%`;
  const parts = SEGMENTS.filter((s) => (breakdown?.[s.key] ?? 0) > 0);

  const meter = {
    role: "meter",
    "aria-label": label,
    "aria-valuemin": 0,
    "aria-valuemax": limit,
    "aria-valuenow": Math.min(used, limit),
    "aria-valuetext": valueText,
  } as const;

  if (variant === "ring") {
    const r = 18;
    const c = 2 * Math.PI * r;
    return (
      <div className={cn(tokenUsageMeterVariants({ variant }), className)} {...props}>
        <svg {...meter} viewBox="0 0 44 44" className="size-12 shrink-0 -rotate-90">
          <circle cx="22" cy="22" r={r} fill="none" strokeWidth="4" className="stroke-line" />
          <circle
            cx="22"
            cy="22"
            r={r}
            fill="none"
            strokeWidth="4"
            strokeLinecap="round"
            stroke={level.stroke}
            strokeDasharray={c}
            strokeDashoffset={c * (1 - ratio)}
            className="transition-[stroke-dashoffset] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
          />
        </svg>
        <div className="min-w-0 space-y-0.5">
          <span className="block text-[11px] text-fg-muted">{label}</span>
          <span className={cn("block font-mono-num text-sm", level.text)}>{percent}%</span>
          <span className="block font-mono-num text-[11px] text-fg-secondary">
            {formatTokens(used)} / {formatTokens(limit)}
            {estimatedCost !== undefined && ` · ${currency}${estimatedCost.toFixed(2)}`}
          </span>
        </div>
      </div>
    );
  }

  // 堆叠条：从后往前叠，每层按累计占比 scaleX
  let acc = 0;
  const stacked = parts.map((p) => {
    acc += breakdown?.[p.key] ?? 0;
    return { ...p, scale: limit > 0 ? Math.min(1, acc / limit) : 0 };
  });

  return (
    <div className={cn(tokenUsageMeterVariants({ variant }), className)} {...props}>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <span className="text-xs font-medium">{label}</span>
        <span className={cn("font-mono-num text-xs", level.text)}>
          {formatTokens(used)} <span className="text-fg-muted">/ {formatTokens(limit)}</span>
        </span>
      </div>
      <div {...meter} className="relative h-2 overflow-hidden rounded-pill bg-well">
        {stacked.length > 0 ? (
          [...stacked].reverse().map((p) => (
            <span
              key={p.key}
              aria-hidden="true"
              className={cn("absolute inset-0 origin-left transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", p.className)}
              style={{ transform: `scaleX(${p.scale})` }}
            />
          ))
        ) : (
          <span
            aria-hidden="true"
            className={cn("absolute inset-0 origin-left transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", level.bar)}
            style={{ transform: `scaleX(${ratio})` }}
          />
        )}
      </div>
      {(parts.length > 0 || estimatedCost !== undefined) && (
        <dl className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-fg-muted">
          {parts.map((p) => (
            <div key={p.key} className="flex items-center gap-1.5">
              <span aria-hidden="true" className={cn("size-2 rounded-pill", p.className)} />
              <dt>{p.label}</dt>
              <dd className="font-mono-num text-fg-secondary">{formatTokens(breakdown?.[p.key] ?? 0)}</dd>
            </div>
          ))}
          {estimatedCost !== undefined && (
            <div className="ml-auto flex items-center gap-1.5">
              <dt>估算费用</dt>
              <dd className="font-mono-num text-fg-secondary">
                {currency}
                {estimatedCost.toFixed(2)}
              </dd>
            </div>
          )}
        </dl>
      )}
    </div>
  );
}
