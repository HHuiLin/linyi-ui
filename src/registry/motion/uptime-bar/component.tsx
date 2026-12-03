"use client";

import * as React from "react";
import { motion, useInView, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";
import { EASE_OUT, SPRING_SNAPPY, staggerDelay } from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useDragGate } from "@/lib/touch";

export type UptimeStatusId = "operational" | "degraded" | "outage" | "maintenance" | "none" | (string & {});

export interface UptimeDay {
  /** 稳定的标识；同一天改状态时保持不变，只换颜色不重播 */
  id: string;
  /** 日期或批次名 */
  label: string;
  status: UptimeStatusId;
  /** 当天的说明 */
  note?: string;
}

export interface UptimeStatusDef {
  label: string;
  /** CSS 颜色，建议用本库语义变量 */
  color: string;
  /** 是否计入可用 */
  available: boolean;
}

export const DEFAULT_UPTIME_STATUSES: Record<string, UptimeStatusDef> = {
  operational: { label: "正常", color: "var(--status-success)", available: true },
  degraded: { label: "降级", color: "var(--status-warning)", available: false },
  outage: { label: "故障", color: "var(--status-danger)", available: false },
  maintenance: { label: "维护", color: "var(--status-info)", available: true },
  none: { label: "无数据", color: "var(--bg-well)", available: true },
};

export interface UptimeBarProps extends Omit<React.ComponentPropsWithRef<"div">, "children"> {
  /** 按时间先后排列 */
  data: UptimeDay[];
  title?: string;
  /** 自定义状态表，会和默认表合并 */
  statuses?: Record<string, UptimeStatusDef>;
  /** 覆盖自动算出的可用率，0 到 100 */
  uptime?: number;
  /** 图例里显示各状态天数 */
  showCounts?: boolean;
  /** 竖条高度 */
  barHeight?: number;
  /** 交互音效，默认开启 */
  sound?: boolean;
}

const BAR_MIN = 6;
const GAP = 2;

/**
 * 可用率条：每天一格，悬停或方向键看当天状态与说明；格子多时按容器宽度只留最近的若干天。
 */
export function UptimeBar({
  data,
  title,
  statuses,
  uptime,
  showCounts = false,
  barHeight = 32,
  sound = true,
  className,
  ...props
}: UptimeBarProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const wrapRef = React.useRef<HTMLDivElement | null>(null);
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const inView = useInView(wrapRef, { once: true, amount: 0.3 });
  const gate = useDragGate(trackRef, "x");
  const [width, setWidth] = React.useState(480);
  const [active, setActive] = React.useState<number | null>(null);
  const table = React.useMemo(() => ({ ...DEFAULT_UPTIME_STATUSES, ...statuses }), [statuses]);

  React.useEffect(() => {
    const el = trackRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = Math.round(entries[0]?.contentRect.width ?? 0);
      if (w > 0) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const capacity = Math.max(1, Math.floor((width + GAP) / (BAR_MIN + GAP)));
  const days = React.useMemo(() => data.slice(-capacity), [data, capacity]);
  const n = days.length;
  const def = (s: string) => table[s] ?? table.none;

  const computed = React.useMemo(() => {
    const known = days.filter((d) => d.status !== "none");
    if (!known.length) return 100;
    return (known.filter((d) => (table[d.status] ?? table.none).available).length / known.length) * 100;
  }, [days, table]);
  const rate = uptime ?? computed;

  const counts = React.useMemo(() => {
    const m = new Map<string, number>();
    for (const d of days) m.set(d.status, (m.get(d.status) ?? 0) + 1);
    return m;
  }, [days]);

  const choose = (i: number | null) => {
    if (i === active) return;
    setActive(i);
    if (i !== null && sound) playSound("tap", { pitch: 0.92 + (i / Math.max(1, n - 1)) * 0.25, volume: 0.14 });
  };

  const indexFromPointer = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || !n) return null;
    return Math.max(0, Math.min(n - 1, Math.floor(((clientX - rect.left) / rect.width) * n)));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!n) return;
    const cur = active ?? n - 1;
    let next: number | null = cur;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = active === null ? n - 1 : Math.min(n - 1, cur + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = active === null ? n - 1 : Math.max(0, cur - 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else if (e.key === "Escape") next = null;
    else return;
    e.preventDefault();
    choose(next);
  };

  const day = active !== null ? days[active] : null;
  const shown = reduce || inView;
  const valueText = day ? `${day.label}，${def(day.status).label}${day.note ? `，${day.note}` : ""}` : "未选中";
  const slotW = n ? width / n : width;
  const activeLeft = active !== null ? (active + 0.5) * slotW : 0;

  return (
    <div
      ref={wrapRef}
      className={cn("w-full rounded-[16px] border border-line-strong bg-surface p-4 text-fg shadow-panel select-none", className)}
      {...props}
    >
      <div className="mb-3 flex items-baseline justify-between gap-2">
        {title && <div className="text-xs font-semibold tracking-tight text-fg">{title}</div>}
        <div className="text-[11px] text-fg-muted">
          可用率 <span className="font-mono-num font-semibold text-fg">{rate.toFixed(rate >= 99.95 ? 0 : 2)}%</span>
        </div>
      </div>

      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label={title ? `${title}每日状态` : "每日状态"}
        aria-valuemin={0}
        aria-valuemax={Math.max(0, n - 1)}
        aria-valuenow={active ?? Math.max(0, n - 1)}
        aria-valuetext={valueText}
        onKeyDown={onKeyDown}
        onBlur={() => choose(null)}
        onPointerMove={(e) => {
          if (e.pointerType === "mouse" || gate.move(e)) choose(indexFromPointer(e.clientX));
        }}
        onPointerDown={(e) => gate.down(e, () => choose(indexFromPointer(e.clientX)))}
        onPointerUp={(e) => {
          if (gate.up(e).tap) choose(indexFromPointer(e.clientX));
        }}
        onPointerCancel={() => gate.cancel()}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") choose(null);
        }}
        className="relative flex min-h-[44px] w-full items-end touch-pan-y rounded-[6px] outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
        style={{ gap: GAP }}
      >
        {days.map((d, i) => (
          <motion.span
            key={d.id}
            aria-hidden="true"
            className="block min-w-0 flex-1 rounded-[3px]"
            style={{
              height: barHeight,
              originY: 1,
              backgroundColor: def(d.status).color,
              transition: "background-color 220ms ease-out",
            }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scaleY: 0.2 }}
            animate={{
              opacity: shown ? (active !== null && active !== i ? 0.55 : 1) : 0,
              scaleY: shown ? (active === i && !reduce ? 1.12 : 1) : 0.2,
            }}
            transition={
              reduce
                ? { duration: 0.12 }
                : { ...SPRING_SNAPPY, opacity: EASE_OUT, delay: active === null && shown ? staggerDelay(i, n, 0.012, 0.6) : 0 }
            }
          />
        ))}

        {day && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-full z-10 mb-2 min-w-[140px] max-w-[220px] -translate-x-1/2 rounded-[10px] border border-line-strong bg-surface/95 px-2.5 py-1.5 text-[11px] shadow-popover backdrop-blur-md"
            style={{ left: Math.min(Math.max(activeLeft, 80), width - 80) }}
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-medium text-fg">{day.label}</span>
              <span className="flex items-center gap-1 text-fg-secondary">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: def(day.status).color }} />
                {def(day.status).label}
              </span>
            </div>
            {day.note && <div className="mt-0.5 text-fg-muted">{day.note}</div>}
          </div>
        )}
      </div>

      <div className="mt-2 flex items-center justify-between text-[10px] text-fg-muted">
        <span>{days[0]?.label}</span>
        <span>{days[n - 1]?.label}</span>
      </div>

      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-fg-secondary" aria-hidden="true">
        {Object.entries(table)
          .filter(([id]) => counts.has(id))
          .map(([id, s]) => (
            <span key={id} className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-[2px]" style={{ backgroundColor: s.color }} />
              {s.label}
              {showCounts && <span className="font-mono-num text-fg-muted">{counts.get(id)}</span>}
            </span>
          ))}
      </div>

      <ul className="sr-only">
        {days.map((d) => (
          <li key={d.id}>
            {d.label}：{def(d.status).label}
            {d.note ? `，${d.note}` : ""}
          </li>
        ))}
      </ul>
    </div>
  );
}
