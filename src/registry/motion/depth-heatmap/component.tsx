"use client";

import * as React from "react";
import { motion, useAnimationControls, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";
import { EASE_OUT, SPRING_SMOOTH } from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useTapGuard } from "@/lib/touch";

export interface DepthHeatmapProps extends Omit<React.ComponentPropsWithRef<"div">, "children"> {
  /** 时间列，按先后排列；值要稳定，推进一列时靠它判断左移 */
  times: string[];
  /** 价位行，从高到低 */
  prices: number[];
  /** 挂单量：values[时间序号][价位序号] */
  values: number[][];
  /** 每个时间点的成交价，画成轨迹线；null 为缺失 */
  trail?: (number | null)[];
  title?: string;
  /** 固定色阶上限；不填取当前最大值 */
  maxValue?: number;
  cellHeight?: number;
  priceFormatter?: (v: number) => string;
  sizeFormatter?: (v: number) => string;
  /** 交互音效，默认开启 */
  sound?: boolean;
}

const LEVELS = 6;

/** 六档色阶：凹槽底色 → 靛青 → 赭黄，全部由令牌混出 */
export function depthColor(level: number) {
  if (level <= 0) return "var(--bg-well)";
  if (level <= 3) return `color-mix(in oklab, var(--chart-3) ${20 + level * 22}%, var(--bg-well))`;
  return `color-mix(in oklab, var(--chart-4) ${(level - 3) * 33}%, var(--chart-3))`;
}

/**
 * 深度热力图：价位 × 时间的挂单量格子，叠一条成交价轨迹；推进一列时整体左移一格，方向键在格子间游走。
 */
export function DepthHeatmap({
  times,
  prices,
  values,
  trail,
  title,
  maxValue,
  cellHeight = 14,
  priceFormatter = (v) => v.toFixed(2),
  sizeFormatter = (v) => (v >= 1000 ? `${(v / 1000).toFixed(1)} 千` : `${Math.round(v)}`),
  sound = true,
  className,
  ...props
}: DepthHeatmapProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const tapGuard = useTapGuard();
  const gridRef = React.useRef<HTMLDivElement | null>(null);
  const [gridW, setGridW] = React.useState(420);
  const [active, setActive] = React.useState<{ t: number; p: number } | null>(null);
  const [focus, setFocus] = React.useState<{ t: number; p: number }>({ t: Math.max(0, times.length - 1), p: 0 });
  const cellRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const shift = useAnimationControls();
  const firstTime = React.useRef(times[0]);

  React.useEffect(() => {
    const el = gridRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = Math.round(entries[0]?.contentRect.width ?? 0);
      if (w > 0) setGridW(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const nT = times.length;
  const nP = prices.length;
  const cellW = gridW / Math.max(1, nT);

  // 最早一列变了：先把整块放回推进前的位置，再滑到 0
  React.useEffect(() => {
    const prevIdx = times.indexOf(firstTime.current);
    firstTime.current = times[0];
    if (reduce || prevIdx <= 0) return;
    shift.set({ x: prevIdx * cellW });
    shift.start({ x: 0, transition: SPRING_SMOOTH });
  }, [times, cellW, reduce, shift]);

  const ceiling = React.useMemo(() => {
    if (maxValue) return maxValue;
    let m = 0;
    for (const col of values) for (const v of col) m = Math.max(m, v ?? 0);
    return m || 1;
  }, [values, maxValue]);

  const level = (v: number) => (v <= 0 ? 0 : Math.min(LEVELS - 1, Math.ceil((v / ceiling) * (LEVELS - 1))));
  const lastTrail = trail ? [...trail].reverse().find((v): v is number => typeof v === "number") : undefined;
  const currentRow =
    lastTrail !== undefined
      ? prices.reduce((best, p, i) => (Math.abs(p - lastTrail) < Math.abs(prices[best] - lastTrail) ? i : best), 0)
      : -1;

  const priceY = (price: number) => {
    // 价位行从高到低，行中心对应价位
    if (nP < 2) return cellHeight / 2;
    const step = (prices[0] - prices[nP - 1]) / (nP - 1);
    return ((prices[0] - price) / step) * cellHeight + cellHeight / 2;
  };
  const trailPath = trail
    ? trail
        .map((v, i) => (typeof v === "number" ? `${i === 0 || typeof trail[i - 1] !== "number" ? "M" : "L"} ${((i + 0.5) * cellW).toFixed(1)} ${priceY(v).toFixed(1)}` : ""))
        .join(" ")
    : "";

  const moveFocus = (t: number, p: number) => {
    const ct = Math.max(0, Math.min(nT - 1, t));
    const cp = Math.max(0, Math.min(nP - 1, p));
    setFocus({ t: ct, p: cp });
    cellRefs.current.get(`${ct}-${cp}`)?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent, t: number, p: number) => {
    if (e.key === "ArrowRight") moveFocus(t + 1, p);
    else if (e.key === "ArrowLeft") moveFocus(t - 1, p);
    else if (e.key === "ArrowDown") moveFocus(t, p + 1);
    else if (e.key === "ArrowUp") moveFocus(t, p - 1);
    else if (e.key === "Home") moveFocus(0, p);
    else if (e.key === "End") moveFocus(nT - 1, p);
    else if (e.key === "Escape") setActive(null);
    else return;
    e.preventDefault();
  };

  const activate = (t: number, p: number) => {
    setActive((a) => (a && a.t === t && a.p === p ? a : { t, p }));
  };

  const tip = active ? { time: times[active.t], price: prices[active.p], size: values[active.t]?.[active.p] ?? 0 } : null;
  const labelEvery = Math.ceil(nT / Math.max(2, Math.floor(gridW / 70)));
  const priceEvery = Math.max(1, Math.ceil(18 / cellHeight));

  return (
    <div
      className={cn("w-full rounded-[16px] border border-line-strong bg-surface p-4 text-fg shadow-panel select-none", className)}
      {...props}
    >
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        {title && <div className="text-xs font-semibold tracking-tight text-fg">{title}</div>}
        <div className="min-h-[16px] font-mono-num text-[11px] text-fg-muted" aria-hidden="true">
          {tip ? (
            <>
              {tip.time} · {priceFormatter(tip.price)} · 挂单 <span className="font-medium text-fg">{sizeFormatter(tip.size)}</span>
            </>
          ) : lastTrail !== undefined ? (
            <>
              最新成交 <span className="font-medium text-fg">{priceFormatter(lastTrail)}</span>
            </>
          ) : null}
        </div>
      </div>

      <div className="flex gap-2">
        <div ref={gridRef} className="relative min-w-0 flex-1 overflow-hidden rounded-[6px]" {...tapGuard.handlers} onPointerLeave={() => setActive(null)}>
          <motion.div animate={shift} initial={false}>
            <div role="grid" aria-label={title ? `${title}深度热力图` : "深度热力图"} aria-rowcount={nP} aria-colcount={nT}>
              {prices.map((price, p) => (
                <div key={price} role="row" className="flex" style={{ height: cellHeight }}>
                  {times.map((time, t) => {
                    const v = values[t]?.[p] ?? 0;
                    const lv = level(v);
                    const isActive = active?.t === t && active?.p === p;
                    return (
                      <span key={time} role="gridcell" className="h-full" style={{ width: cellW }}>
                        <button
                          ref={(el) => {
                            if (el) cellRefs.current.set(`${t}-${p}`, el);
                            else cellRefs.current.delete(`${t}-${p}`);
                          }}
                          type="button"
                          tabIndex={focus.t === t && focus.p === p ? 0 : -1}
                          aria-label={`${time}，价位 ${priceFormatter(price)}，挂单 ${sizeFormatter(v)}`}
                          onPointerEnter={(e) => {
                            if (e.pointerType === "mouse") activate(t, p);
                          }}
                          onFocus={() => {
                            setFocus({ t, p });
                            activate(t, p);
                          }}
                          onClick={() => {
                            activate(t, p);
                            if (sound) playSound("tap", { pitch: 0.9 + (1 - p / Math.max(1, nP - 1)) * 0.3, volume: 0.14 });
                          }}
                          onKeyDown={(e) => onKeyDown(e, t, p)}
                          className={cn(
                            "block h-full w-full outline-none touch-manipulation focus-visible:relative focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-accent",
                            isActive && "relative z-10 ring-1 ring-fg"
                          )}
                          style={{
                            backgroundColor: depthColor(lv),
                            transition: reduce ? undefined : "background-color 280ms cubic-bezier(0.16, 1, 0.3, 1)",
                          }}
                        />
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>
            {trail && (
              <svg className="pointer-events-none absolute left-0 top-0" width={gridW} height={nP * cellHeight} aria-hidden="true">
                <motion.path
                  d={trailPath}
                  fill="none"
                  stroke="var(--fg-primary)"
                  strokeWidth={1.5}
                  strokeLinejoin="round"
                  initial={reduce ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={reduce ? { duration: 0 } : { ...EASE_OUT, duration: 0.8 }}
                />
              </svg>
            )}
          </motion.div>
        </div>

        <div className="relative w-12 shrink-0 font-mono-num text-[9px]" aria-hidden="true" style={{ height: nP * cellHeight }}>
          {prices.map((price, p) =>
            p % priceEvery === 0 || p === currentRow ? (
              <span
                key={price}
                className={cn(
                  "absolute left-0 -translate-y-1/2 rounded-[3px] px-1",
                  p === currentRow ? "z-10 bg-inverse text-fg-inverse" : "text-fg-muted"
                )}
                style={{ top: p * cellHeight + cellHeight / 2 }}
              >
                {priceFormatter(price)}
              </span>
            ) : null
          )}
        </div>
      </div>

      <div className="relative mt-1 h-3 mr-14 font-mono-num text-[9px] text-fg-muted" aria-hidden="true">
        {times.map((time, t) =>
          t % labelEvery === 0 ? (
            <span key={time} className="absolute top-0 whitespace-nowrap" style={{ left: t * cellW }}>
              {time}
            </span>
          ) : null
        )}
      </div>

      <div className="mt-2 flex items-center justify-end gap-1 text-[10px] text-fg-muted" aria-hidden="true">
        <span className="mr-1">挂单少</span>
        {Array.from({ length: LEVELS }, (_, lv) => (
          <span key={lv} className="h-2.5 w-4 rounded-[2px]" style={{ backgroundColor: depthColor(lv) }} />
        ))}
        <span className="ml-1">多</span>
      </div>
    </div>
  );
}
