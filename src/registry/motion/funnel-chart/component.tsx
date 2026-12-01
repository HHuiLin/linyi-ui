"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { EASE_OUT } from "@/lib/motion";

export interface FunnelStep {
  label: string;
  value: number;
  /** 1–8，对应 --chart-1..8；不填按顺序取色 */
  colorIndex?: number;
}

export const funnelChartVariants = cva("w-full rounded-[16px] border p-4 text-fg select-none", {
  variants: {
    variant: {
      surface: "border-line-strong bg-surface shadow-panel",
      well: "border-line-well bg-well/55",
    },
  },
  defaultVariants: { variant: "surface" },
});

export interface FunnelChartProps
  extends Omit<React.ComponentPropsWithRef<"div">, "children">,
    VariantProps<typeof funnelChartVariants> {
  steps: FunnelStep[];
  title?: string;
  subtitle?: string;
  /** 每一层的高度（像素），默认 44 */
  rowHeight?: number;
  valueFormatter?: (value: number) => string;
  /** 受控：当前高亮的步骤 */
  activeIndex?: number | null;
  onActiveChange?: (index: number | null) => void;
}

const pct = (n: number) => `${(n * 100).toFixed(n < 0.1 ? 1 : 0)}%`;
const defaultFormat = (n: number) => n.toLocaleString("zh-CN");

/**
 * 交互转化漏斗图：零依赖 SVG，宽度按数值比例，相邻两层用梯形相连。
 * 悬停、轻点或键盘聚焦某一层，显示该步转化率与累计转化率。
 */
export function FunnelChart({
  steps,
  title,
  subtitle,
  rowHeight = 44,
  valueFormatter = defaultFormat,
  activeIndex: activeProp,
  onActiveChange,
  variant,
  className,
  ...props
}: FunnelChartProps) {
  const reduceMotion = useReducedMotion();
  const [innerActive, setInnerActive] = React.useState<number | null>(null);
  const active = activeProp === undefined ? innerActive : activeProp;
  const setActive = (i: number | null) => {
    if (activeProp === undefined) setInnerActive(i);
    onActiveChange?.(i);
  };

  const max = Math.max(1, ...steps.map((s) => s.value));
  const first = steps[0]?.value || 1;
  const W = 100;
  const gap = 4;
  const H = steps.length * rowHeight;
  const focusIndex = active ?? steps.length - 1;
  const focused = steps[focusIndex];

  return (
    <div className={cn(funnelChartVariants({ variant }), className)} {...props}>
      {(title || subtitle) && (
        <div className="mb-3">
          {title && <h3 className="text-sm font-semibold tracking-tight">{title}</h3>}
          {subtitle && <p className="text-[11px] text-fg-muted">{subtitle}</p>}
        </div>
      )}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          className="w-full touch-pan-y overflow-visible"
          style={{ height: H }}
          aria-hidden="true"
        >
          {steps.map((step, i) => {
            const top = (step.value / max) * W;
            const nextValue = steps[i + 1]?.value ?? step.value * 0.82;
            const bottom = (nextValue / max) * W;
            const y = i * rowHeight;
            const h = rowHeight - gap;
            const color = `var(--chart-${(((step.colorIndex ?? i + 1) - 1) % 8) + 1})`;
            const dim = active !== null && active !== i;
            return (
              <motion.path
                key={step.label}
                d={`M ${(W - top) / 2} ${y} L ${(W + top) / 2} ${y} L ${(W + bottom) / 2} ${y + h} L ${(W - bottom) / 2} ${y + h} Z`}
                fill={color}
                initial={reduceMotion ? false : { scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: dim ? 0.35 : 1 }}
                transition={{ ...EASE_OUT, delay: reduceMotion ? 0 : i * 0.06 }}
                style={{ transformOrigin: "50% 50%", transformBox: "fill-box" }}
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
                onClick={() => setActive(active === i ? null : i)}
              />
            );
          })}
        </svg>
        <ol className="flex list-none flex-col p-0" aria-label={title ? `${title}各步骤` : "漏斗各步骤"}>
          {steps.map((step, i) => {
            const prev = steps[i - 1];
            const stepRate = prev ? step.value / (prev.value || 1) : 1;
            return (
              <li key={step.label} className="flex" style={{ height: rowHeight }}>
                <button
                  type="button"
                  aria-pressed={active === i}
                  aria-label={`${step.label}：${valueFormatter(step.value)}，较上一步 ${pct(stepRate)}，累计 ${pct(step.value / first)}`}
                  onPointerEnter={() => setActive(i)}
                  onPointerLeave={() => setActive(null)}
                  onFocus={() => setActive(i)}
                  onBlur={() => setActive(null)}
                  onClick={() => setActive(active === i ? null : i)}
                  className={cn(
                    "flex min-w-[7.5rem] cursor-pointer flex-col justify-center rounded-[8px] px-2 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent",
                    active === i ? "bg-well" : "hover:bg-well/60"
                  )}
                  style={{ height: rowHeight - gap }}
                >
                  <span className="text-[11px] text-fg-secondary">{step.label}</span>
                  <span className="font-mono-num text-xs text-fg">
                    {valueFormatter(step.value)}
                    {prev && <span className="ml-1.5 text-[10px] text-fg-muted">{pct(stepRate)}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      {focused && (
        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-2.5 text-[11px] text-fg-muted" aria-live="polite">
          <span className="text-fg">{focused.label}</span>
          {focusIndex > 0 && (
            <span>
              较上一步 <span className="font-mono-num text-fg">{pct(focused.value / (steps[focusIndex - 1].value || 1))}</span>
            </span>
          )}
          <span>
            累计转化 <span className="font-mono-num text-fg">{pct(focused.value / first)}</span>
          </span>
        </p>
      )}
    </div>
  );
}
