"use client";

import * as React from "react";
import { motion, useInView, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";
import { SPRING_PROGRESS, SPRING_SMOOTH, staggerDelay } from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useDragGate } from "@/lib/touch";

export interface VolumeBin {
  /** 稳定的标识 */
  id: string;
  /** 价位区间下沿 */
  low: number;
  /** 价位区间上沿 */
  high: number;
  volume: number;
}

export interface VolumeProfileProps extends Omit<React.ComponentPropsWithRef<"div">, "children"> {
  /** 调用方自己分好的价位区间，互不重叠，顺序不限 */
  bins: VolumeBin[];
  title?: string;
  /** 价值区间覆盖的成交量比例，默认 0.7 */
  valueArea?: number;
  /** 每档高度 */
  rowHeight?: number;
  priceFormatter?: (v: number) => string;
  volumeFormatter?: (v: number) => string;
  /** 交互音效，默认开启 */
  sound?: boolean;
}

/** 从最大成交档出发，每次往量更大的一侧扩一档，直到覆盖指定比例 */
export function computeValueArea(volumes: number[], ratio: number) {
  const total = volumes.reduce((s, v) => s + Math.max(0, v), 0);
  if (!volumes.length || total <= 0) return { poc: -1, from: -1, to: -1 };
  const poc = volumes.reduce((best, v, i) => (v > volumes[best] ? i : best), 0);
  let from = poc;
  let to = poc;
  let acc = volumes[poc];
  while (acc < total * ratio && (from > 0 || to < volumes.length - 1)) {
    const up = from > 0 ? volumes[from - 1] : -1;
    const down = to < volumes.length - 1 ? volumes[to + 1] : -1;
    if (up >= down) {
      from -= 1;
      acc += up;
    } else {
      to += 1;
      acc += down;
    }
  }
  return { poc, from, to };
}

/**
 * 成交量分布：按价位区间画量条，标出最大成交价位和价值区间；悬停、竖向拖动或上下键逐档读数。
 */
export function VolumeProfile({
  bins,
  title,
  valueArea = 0.7,
  rowHeight = 18,
  priceFormatter = (v) => v.toFixed(2),
  volumeFormatter = (v) => (v >= 10_000 ? `${(v / 10_000).toFixed(1)} 万` : v.toLocaleString("zh-CN")),
  sound = true,
  className,
  ...props
}: VolumeProfileProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const wrapRef = React.useRef<HTMLDivElement | null>(null);
  const plotRef = React.useRef<HTMLDivElement | null>(null);
  const inView = useInView(wrapRef, { once: true, amount: 0.3 });
  const gate = useDragGate(plotRef, "hold");
  const [active, setActive] = React.useState<number | null>(null);

  // 高价在上
  const rows = React.useMemo(() => [...bins].sort((a, b) => b.low - a.low), [bins]);
  const n = rows.length;
  const max = Math.max(1, ...rows.map((r) => r.volume));
  const area = React.useMemo(() => computeValueArea(rows.map((r) => r.volume), valueArea), [rows, valueArea]);
  const inArea = (i: number) => i >= area.from && i <= area.to;

  const choose = (i: number | null) => {
    if (i === active) return;
    setActive(i);
    if (i !== null && sound) playSound("tap", { pitch: 0.9 + (1 - i / Math.max(1, n - 1)) * 0.3, volume: 0.14 });
  };

  const indexFromPointer = (clientY: number) => {
    const rect = plotRef.current?.getBoundingClientRect();
    if (!rect || !n) return null;
    return Math.max(0, Math.min(n - 1, Math.floor((clientY - rect.top) / rowHeight)));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!n) return;
    const cur = active ?? area.poc;
    let next: number | null = cur;
    if (e.key === "ArrowDown") next = active === null ? area.poc : Math.min(n - 1, cur + 1);
    else if (e.key === "ArrowUp") next = active === null ? area.poc : Math.max(0, cur - 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else if (e.key === "Escape") next = null;
    else return;
    e.preventDefault();
    choose(next);
  };

  const describe = (i: number) => {
    const r = rows[i];
    if (!r) return "无数据";
    const tag = i === area.poc ? "，最大成交价位" : inArea(i) ? "，价值区间内" : "，价值区间外";
    return `${priceFormatter(r.low)} 至 ${priceFormatter(r.high)}，成交 ${volumeFormatter(r.volume)}${tag}`;
  };

  const grown = reduce || inView;
  const poc = rows[area.poc];
  const vah = rows[area.from]?.high;
  const val = rows[area.to]?.low;

  return (
    <div
      ref={wrapRef}
      className={cn("w-full rounded-[16px] border border-line-strong bg-surface p-4 text-fg shadow-panel select-none", className)}
      {...props}
    >
      {title && <div className="mb-2 text-xs font-semibold tracking-tight text-fg">{title}</div>}
      <dl className="mb-3 grid grid-cols-3 gap-2 font-mono-num text-[11px]">
        <div className="rounded-[8px] bg-well/60 px-2 py-1.5">
          <dt className="text-[10px] text-fg-muted">最大成交价位</dt>
          <dd className="font-semibold text-accent">{poc ? `${priceFormatter((poc.low + poc.high) / 2)}` : "—"}</dd>
        </div>
        <div className="rounded-[8px] bg-well/60 px-2 py-1.5">
          <dt className="text-[10px] text-fg-muted">价值区间上沿</dt>
          <dd className="font-semibold text-fg">{vah !== undefined ? priceFormatter(vah) : "—"}</dd>
        </div>
        <div className="rounded-[8px] bg-well/60 px-2 py-1.5">
          <dt className="text-[10px] text-fg-muted">价值区间下沿</dt>
          <dd className="font-semibold text-fg">{val !== undefined ? priceFormatter(val) : "—"}</dd>
        </div>
      </dl>

      <div className="flex gap-2">
        <div className="w-14 shrink-0 font-mono-num text-[9px] text-fg-muted" aria-hidden="true">
          {rows.map((r, i) => (
            <div key={r.id} className={cn("flex items-center justify-end pr-1", i === active && "text-fg")} style={{ height: rowHeight }}>
              {i % 2 === 0 || i === area.poc ? priceFormatter(r.low) : ""}
            </div>
          ))}
        </div>
        <div
          ref={plotRef}
          role="slider"
          tabIndex={0}
          aria-orientation="vertical"
          aria-label={title ? `${title}成交量分布` : "成交量分布"}
          aria-valuemin={0}
          aria-valuemax={Math.max(0, n - 1)}
          aria-valuenow={active ?? Math.max(0, area.poc)}
          aria-valuetext={describe(active ?? area.poc)}
          onKeyDown={onKeyDown}
          onBlur={() => choose(null)}
          onPointerMove={(e) => {
            if (e.pointerType === "mouse" || gate.move(e)) choose(indexFromPointer(e.clientY));
          }}
          onPointerDown={(e) => gate.down(e, () => choose(indexFromPointer(e.clientY)))}
          onPointerUp={(e) => {
            if (gate.up(e).tap) choose(indexFromPointer(e.clientY));
          }}
          onPointerCancel={() => gate.cancel()}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") choose(null);
          }}
          className="relative min-w-0 flex-1 touch-manipulation rounded-[6px] outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
          style={{ height: n * rowHeight }}
        >
          {area.from >= 0 && (
            <motion.div
              aria-hidden="true"
              className="absolute inset-x-0 rounded-[6px] border border-dashed border-line-strong bg-surface-hover/60"
              initial={false}
              animate={{ top: area.from * rowHeight, height: (area.to - area.from + 1) * rowHeight }}
              transition={reduce ? { duration: 0 } : SPRING_PROGRESS}
            />
          )}
          {rows.map((r, i) => {
            const isPoc = i === area.poc;
            return (
              <div key={r.id} className="relative flex items-center" style={{ height: rowHeight }}>
                <motion.span
                  aria-hidden="true"
                  className="block h-[70%] rounded-r-[4px]"
                  style={{
                    width: "100%",
                    originX: 0,
                    backgroundColor: isPoc ? "var(--accent)" : "var(--chart-3)",
                    opacity: isPoc ? 1 : inArea(i) ? 0.78 : 0.32,
                  }}
                  initial={reduce ? false : { scaleX: 0 }}
                  animate={{ scaleX: grown ? r.volume / max : 0, filter: active !== null && active !== i ? "saturate(0.5)" : "saturate(1)" }}
                  transition={reduce ? { duration: 0 } : { ...SPRING_SMOOTH, delay: staggerDelay(i, n, 0.025, 0.45) }}
                />
                {i === active && (
                  <span className="pointer-events-none absolute right-1 rounded-[4px] bg-surface/90 px-1 font-mono-num text-[10px] text-fg shadow-panel">
                    {volumeFormatter(r.volume)}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <table className="sr-only">
        <caption>{title ?? "成交量分布"}</caption>
        <thead>
          <tr>
            <th scope="col">价位区间</th>
            <th scope="col">成交量</th>
            <th scope="col">标记</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id}>
              <td>
                {priceFormatter(r.low)} 至 {priceFormatter(r.high)}
              </td>
              <td>{volumeFormatter(r.volume)}</td>
              <td>{i === area.poc ? "最大成交价位" : inArea(i) ? "价值区间内" : "价值区间外"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
