"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, ArrowDownRight, Activity } from "lucide-react";
import { cn } from "@/lib/cn";
import { INSTANT_TRANSITION, SPRING_SNAPPY, SPRING_SMOOTH } from "@/lib/motion";

export type TimeframeKey = "7d" | "30d" | "90d";

export interface MetricCardItem {
  id: string;
  label: string;
  value: string;
  delta: string;
  positive: boolean;
  accent?: boolean;
  caption: string;
}

export interface ActivityBarPoint {
  label: string;
  value: number;
}

export interface BentoDataset {
  metrics: MetricCardItem[];
  bars: ActivityBarPoint[];
  totalLabel: string;
}

export interface BentoMetricsProps {
  datasets?: Record<TimeframeKey, BentoDataset>;
  defaultTimeframe?: TimeframeKey;
  compact?: boolean;
  className?: string;
}

const DEFAULT_DATASETS: Record<TimeframeKey, BentoDataset> = {
  "7d": {
    totalLabel: "近 7 天日均调用",
    metrics: [
      { id: "installs", label: "组件安装", value: "12,480", delta: "+14.2%", positive: true, accent: true, caption: "较上周期" },
      { id: "latency", label: "首屏耗时", value: "118ms", delta: "-8.4%", positive: true, caption: "P95 响应" },
      { id: "fps", label: "动画帧率", value: "60.0", delta: "+0.4%", positive: true, caption: "实测均值" },
      { id: "errors", label: "异常占比", value: "0.02%", delta: "-0.01%", positive: true, caption: "生产监控" },
    ],
    bars: [
      { label: "周一", value: 58 },
      { label: "周二", value: 74 },
      { label: "周三", value: 66 },
      { label: "周四", value: 89 },
      { label: "周五", value: 94 },
      { label: "周六", value: 71 },
      { label: "周日", value: 82 },
    ],
  },
  "30d": {
    totalLabel: "近 30 天阶段调用",
    metrics: [
      { id: "installs", label: "组件安装", value: "48,920", delta: "+22.6%", positive: true, accent: true, caption: "较上周期" },
      { id: "latency", label: "首屏耗时", value: "124ms", delta: "-5.1%", positive: true, caption: "P95 响应" },
      { id: "fps", label: "动画帧率", value: "59.8", delta: "+0.2%", positive: true, caption: "实测均值" },
      { id: "errors", label: "异常占比", value: "0.03%", delta: "+0.01%", positive: false, caption: "生产监控" },
    ],
    bars: [
      { label: "W1", value: 62 },
      { label: "W2", value: 78 },
      { label: "W3", value: 85 },
      { label: "W4", value: 92 },
      { label: "W5", value: 79 },
      { label: "W6", value: 88 },
      { label: "W7", value: 96 },
    ],
  },
  "90d": {
    totalLabel: "近 90 天季度趋势",
    metrics: [
      { id: "installs", label: "组件安装", value: "142.6K", delta: "+38.9%", positive: true, accent: true, caption: "季度累计" },
      { id: "latency", label: "首屏耗时", value: "131ms", delta: "-12.0%", positive: true, caption: "P95 响应" },
      { id: "fps", label: "动画帧率", value: "59.9", delta: "+1.1%", positive: true, caption: "实测均值" },
      { id: "errors", label: "异常占比", value: "0.02%", delta: "-0.03%", positive: true, caption: "生产监控" },
    ],
    bars: [
      { label: "4月", value: 48 },
      { label: "5月上", value: 61 },
      { label: "5月下", value: 72 },
      { label: "6月上", value: 77 },
      { label: "6月下", value: 84 },
      { label: "7月上", value: 91 },
      { label: "7月下", value: 98 },
    ],
  },
};

const TIMEFRAMES: { key: TimeframeKey; label: string }[] = [
  { key: "7d", label: "7天" },
  { key: "30d", label: "30天" },
  { key: "90d", label: "90天" },
];

export function BentoMetrics({
  datasets = DEFAULT_DATASETS,
  defaultTimeframe = "7d",
  compact = false,
  className,
}: BentoMetricsProps) {
  const uid = React.useId();
  const reduce = !!useReducedMotion();
  const [timeframe, setTimeframe] = React.useState<TimeframeKey>(defaultTimeframe);
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null);

  const current = datasets[timeframe];
  const maxVal = Math.max(...current.bars.map((b) => b.value), 1);
  const activePoint =
    hoveredIdx !== null && current.bars[hoveredIdx]
      ? current.bars[hoveredIdx]
      : current.bars[current.bars.length - 1];

  if (compact) {
    return (
      <div className={cn("w-full max-w-[260px] space-y-2", className)}>
        <div className="grid grid-cols-3 gap-1.5">
          {current.metrics.slice(0, 3).map((m) => (
            <div
              key={m.id}
              className="rounded-control border border-line bg-surface p-2.5"
            >
              <div className="truncate text-[10px] text-fg-muted">{m.label}</div>
              <div
                className={cn(
                  "mt-1 font-mono-num text-sm font-semibold",
                  m.accent ? "text-accent" : "text-fg"
                )}
              >
                {m.value}
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-control border border-line bg-surface p-2.5">
          <div className="mb-2 flex items-center justify-between text-[10px]">
            <span className="text-fg-muted">日活跃指数</span>
            <span className="font-mono-num font-medium text-fg">
              {activePoint.label} · {activePoint.value}
            </span>
          </div>
          <div className="flex h-9 items-end gap-1.5">
            {current.bars.map((bar, idx) => {
              const isHighlighted = hoveredIdx === idx || (hoveredIdx === null && idx === current.bars.length - 1);
              return (
                <button
                  key={bar.label}
                  type="button"
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") setHoveredIdx(idx);
                  }}
                  onClick={() => setHoveredIdx(idx)}
                  onFocus={() => setHoveredIdx(idx)}
                  onPointerLeave={(e) => {
                    if (e.pointerType === "mouse") setHoveredIdx(null);
                  }}
                  aria-label={`${bar.label} 活跃度 ${bar.value}`}
                  className="flex h-full flex-1 cursor-pointer items-end"
                >
                  {/* 柱高用 clipPath 裁切而非 height 动画，切换数据时不触发布局重排 */}
                  <motion.span
                    initial={false}
                    animate={{
                      clipPath: `inset(${100 - Math.max(18, Math.round((bar.value / maxVal) * 100))}% 0% 0% 0% round 4px 4px 0px 0px)`,
                    }}
                    transition={reduce ? INSTANT_TRANSITION : SPRING_SMOOTH}
                    className={cn(
                      "block h-full w-full transition-colors",
                      isHighlighted ? "bg-accent" : "bg-well hover:bg-line-strong"
                    )}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("w-full max-w-2xl space-y-3.5", className)}>
      {/* Header & Timeframe Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-accent" aria-hidden="true" />
          <span className="text-xs font-medium text-fg">运行指标概览</span>
        </div>

        <div
          className="inline-flex items-center gap-0.5 rounded-pill border border-line bg-well p-0.5"
          role="tablist"
          aria-label="统计周期"
        >
          {TIMEFRAMES.map((tf) => {
            const active = timeframe === tf.key;
            return (
              <button
                key={tf.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setTimeframe(tf.key);
                  setHoveredIdx(null);
                }}
                className={cn(
                  "relative cursor-pointer rounded-pill px-3 py-1 font-mono-num text-[11px] font-medium transition-colors",
                  active ? "text-fg" : "text-fg-muted hover:text-fg-secondary"
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`bento-timeframe-pill-${uid}`}
                    transition={reduce ? INSTANT_TRANSITION : SPRING_SNAPPY}
                    className="absolute inset-0 rounded-pill border border-line bg-surface shadow-panel"
                  />
                )}
                <span className="relative z-10">{tf.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI Bento Grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {current.metrics.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-well border border-line bg-surface p-4 shadow-panel transition-colors hover:border-line-strong"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[11px] text-fg-muted">{item.label}</span>
              <span
                className={cn(
                  "inline-flex items-center gap-0.5 rounded-pill px-1.5 py-0.5 font-mono-num text-[10px] font-medium",
                  item.positive
                    ? "bg-success-soft text-success"
                    : "bg-danger-soft text-danger"
                )}
              >
                {item.positive ? (
                  <ArrowUpRight className="h-2.5 w-2.5" />
                ) : (
                  <ArrowDownRight className="h-2.5 w-2.5" />
                )}
                {item.delta}
              </span>
            </div>

            <div
              className={cn(
                "mt-3 font-mono-num text-xl font-semibold tracking-tight",
                item.accent ? "text-accent" : "text-fg"
              )}
            >
              {item.value}
            </div>
            <div className="mt-1 text-[10px] text-fg-muted">{item.caption}</div>
          </div>
        ))}
      </div>

      {/* Interactive Mini Bar-Chart Card */}
      <div className="rounded-panel border border-line bg-surface p-4 shadow-panel">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
          <div>
            <div className="text-xs font-medium text-fg">{current.totalLabel}</div>
            <div className="mt-0.5 text-[11px] text-fg-muted">
              悬停或聚焦柱体查看各时段活跃读数
            </div>
          </div>

          <div className="flex items-baseline gap-2 rounded-control border border-line bg-surface-2 px-3 py-1.5">
            <span className="text-[11px] text-fg-secondary">{activePoint.label}</span>
            <span className="font-mono-num text-base font-semibold text-accent">
              {activePoint.value}
            </span>
            <span className="font-mono-num text-[10px] text-fg-muted">/ 100</span>
          </div>
        </div>

        <div className="mt-4 grid h-32 grid-cols-7 items-end gap-2 sm:gap-3">
          {current.bars.map((bar, idx) => {
            const pct = Math.max(14, Math.round((bar.value / maxVal) * 100));
            const isSelected =
              hoveredIdx === idx || (hoveredIdx === null && idx === current.bars.length - 1);
            return (
              <button
                key={`${timeframe}-${bar.label}`}
                type="button"
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setHoveredIdx(idx);
                }}
                onClick={() => setHoveredIdx(idx)}
                onFocus={() => setHoveredIdx(idx)}
                onPointerLeave={(e) => {
                  if (e.pointerType === "mouse") setHoveredIdx(null);
                }}
                aria-label={`${bar.label}：${bar.value}`}
                className="group flex h-full cursor-pointer flex-col items-center justify-end gap-1.5 outline-none"
              >
                <div className="flex h-full w-full items-end rounded-t-control bg-well/60 p-0.5">
                  <motion.div
                    initial={false}
                    animate={{ clipPath: `inset(${100 - pct}% 0% 0% 0% round 6px)` }}
                    transition={reduce ? INSTANT_TRANSITION : SPRING_SMOOTH}
                    className={cn(
                      "h-full w-full transition-colors",
                      isSelected
                        ? "bg-accent"
                        : "bg-fg/20 group-hover:bg-fg/40 group-focus-visible:bg-accent"
                    )}
                  />
                </div>
                <span
                  className={cn(
                    "font-mono-num text-[10px] transition-colors",
                    isSelected ? "font-medium text-fg" : "text-fg-muted"
                  )}
                >
                  {bar.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
