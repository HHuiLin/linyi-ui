"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";
import { INSTANT_TRANSITION, SPRING_SMOOTH } from "@/lib/motion";

export interface CaissonNode {
  id: string;
  direction: string;
  label: string;
  angle: number;
  note: string;
}

export interface CaissonCompassProps {
  nodes?: CaissonNode[];
  elevated?: boolean;
  compact?: boolean;
  className?: string;
}

const DEFAULT_NODES: CaissonNode[] = [
  { id: "east", direction: "东", label: "春生", angle: 0, note: "草木初萌 · 启始态" },
  { id: "south", direction: "南", label: "夏长", angle: 90, note: "光影饱满 · 运行态" },
  { id: "west", direction: "西", label: "秋收", angle: 180, note: "沉静明晰 · 审校态" },
  { id: "north", direction: "北", label: "冬藏", angle: 270, note: "端砚深潜 · 归档态" },
];

export function CaissonCompass({
  nodes = DEFAULT_NODES,
  elevated = true,
  compact = false,
  className,
}: CaissonCompassProps) {
  const reduce = !!useReducedMotion();
  const dialTransition = reduce ? INSTANT_TRANSITION : SPRING_SMOOTH;
  const [selected, setSelected] = React.useState(0);
  const active = nodes[selected] ?? nodes[0];

  return (
    <div
      className={cn(
        // 宽度不足以并排放下罗盘与节气列表时自动换行为上下布局（按容器宽度而非视口判断）
        "w-full flex flex-wrap items-center justify-center gap-4",
        compact ? "max-w-[270px]" : "max-w-[440px]",
        className
      )}
    >
      {/* Concentric Recessed Caisson Dome */}
      <button
        type="button"
        onClick={() => setSelected((i) => (i + 1) % nodes.length)}
        aria-label={`旋转藻井罗盘，当前：${active.label}`}
        className={cn(
          "relative flex items-center justify-center flex-shrink-0 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-full",
          compact ? "h-[144px] w-[144px]" : "h-[196px] w-[196px]"
        )}
      >
        {/* Outer Square Layer */}
        <motion.div
          animate={{ rotate: active.angle * 0.25 }}
          transition={dialTransition}
          className={cn(
            "absolute rounded-[12px] border border-line-strong bg-surface",
            compact ? "h-[118px] w-[118px]" : "h-[164px] w-[164px]"
          )}
          style={{
            boxShadow: elevated
              ? "inset 0 8px 18px rgba(32, 24, 14, 0.10), 0 6px 16px -10px rgba(0,0,0,0.22)"
              : undefined,
          }}
        />

        {/* Middle Rotated Layer (Octagonal Tier) */}
        <motion.div
          animate={{ rotate: 45 - active.angle * 0.5 }}
          transition={dialTransition}
          className={cn(
            "absolute rounded-[10px] border border-accent-border bg-surface-2",
            compact ? "h-[92px] w-[92px]" : "h-[126px] w-[126px]"
          )}
          style={{
            boxShadow: elevated
              ? "inset 0 6px 14px rgba(32, 24, 14, 0.12), 0 4px 12px -8px rgba(0,0,0,0.22)"
              : undefined,
          }}
        />

        {/* Inner Celestial Well */}
        <motion.div
          animate={{ rotate: active.angle }}
          transition={dialTransition}
          className={cn(
            "relative z-10 rounded-full flex items-center justify-center",
            compact ? "h-[60px] w-[60px]" : "h-[82px] w-[82px]"
          )}
          style={{
            background: "radial-gradient(circle at 32% 28%, var(--oriental-caisson-hub-bg-1, #2E2A25) 0%, var(--oriental-caisson-hub-bg-2, #161411) 100%)",
            color: "var(--oriental-caisson-hub-fg, #F5F2EA)",
            boxShadow: elevated
              ? "0 12px 24px -8px rgba(0,0,0,0.48), inset 0 1px 2px rgba(255,248,234,0.26)"
              : undefined,
          }}
        >
          <span
            className="absolute top-1.5 h-1.5 w-1.5 rounded-full"
            style={{ background: "var(--accent)" }}
          />
        </motion.div>

        {/* Upright centered label */}
        <div className="pointer-events-none absolute z-20 text-center text-[color:var(--oriental-caisson-hub-fg,#F5F2EA)]">
          <div className={cn("font-serif font-medium", compact ? "text-xs" : "text-sm")}>
            {active.label}
          </div>
          <div className="font-mono-num text-[9px] opacity-65">{active.angle}°</div>
        </div>
      </button>

      {/* Cardinal Controls */}
      <div className={cn("flex-1 space-y-1.5", compact ? "min-w-[96px]" : "min-w-[200px]")}>
        {nodes.map((node, idx) => {
          const isOn = idx === selected;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => setSelected(idx)}
              className={cn(
                "w-full rounded-[10px] border px-2.5 py-1.5 text-left transition cursor-pointer flex items-center justify-between gap-2",
                isOn
                  ? "border-accent-border bg-surface text-fg shadow-panel"
                  : "border-line bg-surface-2/60 text-fg-secondary hover:border-line-strong"
              )}
            >
              <span className="flex flex-shrink-0 items-center gap-1.5 whitespace-nowrap text-xs">
                <span className="font-serif opacity-65">{node.direction}</span>
                <span className="font-serif font-medium">{node.label}</span>
              </span>
              {!compact && (
                <span className="min-w-0 font-mono-num text-[10px] text-fg-muted truncate">
                  {node.note}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
