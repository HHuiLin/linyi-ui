"use client";

import * as React from "react";
import { motion, useReducedMotionConfig, useInView } from "motion/react";
import { cn } from "@/lib/cn";
import { EASE_OUT, SPRING_PROGRESS, SPRING_SMOOTH, staggerDelay } from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useDragGate } from "@/lib/touch";

export interface Candle {
  /** 稳定的标识，比如开盘时间；十字线按它锚定 */
  id: string;
  /** 横轴和读数里显示的时间 */
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type TrendColors = "red-up" | "green-up";

export interface CandlestickChartProps extends Omit<React.ComponentPropsWithRef<"div">, "children"> {
  /** 按时间升序；实时更新时改写最后一根，新周期追加一根 */
  candles: Candle[];
  title?: string;
  /** 涨跌配色：默认红涨绿跌 */
  trend?: TrendColors;
  /** 价格区高度 */
  height?: number;
  /** 成交量区高度，0 为不显示 */
  volumeHeight?: number;
  priceFormatter?: (v: number) => string;
  volumeFormatter?: (v: number) => string;
  /** 受控：十字线所在 K 线的 id */
  activeId?: string | null;
  onActiveIdChange?: (id: string | null) => void;
  /** 交互音效，默认开启 */
  sound?: boolean;
}

const compactVolume = (v: number) =>
  v >= 1e8 ? `${(v / 1e8).toFixed(2)}亿` : v >= 1e4 ? `${(v / 1e4).toFixed(1)}万` : `${Math.round(v)}`;

/**
 * K 线图：实体加影线、成交量在下、最新价虚线；十字线按 id 锚定，新数据进来不跳，方向键逐根读开高低收。
 */
export function CandlestickChart({
  candles,
  title,
  trend = "red-up",
  height = 240,
  volumeHeight = 56,
  priceFormatter = (v) => v.toFixed(2),
  volumeFormatter = compactVolume,
  activeId: activeProp,
  onActiveIdChange,
  sound = true,
  className,
  ...props
}: CandlestickChartProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const wrapRef = React.useRef<HTMLDivElement | null>(null);
  const plotRef = React.useRef<HTMLDivElement | null>(null);
  const inView = useInView(wrapRef, { once: true, amount: 0.3 });
  const gate = useDragGate(plotRef, "x");
  const [width, setWidth] = React.useState(520);
  const [innerActive, setInnerActive] = React.useState<string | null>(null);
  const activeId = activeProp !== undefined ? activeProp : innerActive;

  React.useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = Math.round(entries[0]?.contentRect.width ?? 0);
      if (w > 0) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const up = trend === "red-up" ? "var(--chart-1)" : "var(--chart-2)";
  const down = trend === "red-up" ? "var(--chart-2)" : "var(--chart-1)";
  const n = candles.length;
  const padL = 4;
  const padR = 56;
  const padT = 8;
  const gapV = volumeHeight > 0 ? 8 : 0;
  const axisH = 18;
  const total = height + gapV + volumeHeight + axisH;
  const plotW = Math.max(120, width - padL - padR);
  const slot = plotW / Math.max(1, n);
  const bodyW = Math.max(2, Math.min(14, slot * 0.64));
  const cx = (i: number) => padL + slot * (i + 0.5);

  const { lo, hi, vmax } = React.useMemo(() => {
    let l = Infinity;
    let h = -Infinity;
    let v = 0;
    for (const c of candles) {
      l = Math.min(l, c.low);
      h = Math.max(h, c.high);
      v = Math.max(v, c.volume);
    }
    if (!Number.isFinite(l)) return { lo: 0, hi: 1, vmax: 1 };
    const pad = (h - l || 1) * 0.08;
    return { lo: l - pad, hi: h + pad, vmax: v || 1 };
  }, [candles]);

  const yOf = (p: number) => padT + (1 - (p - lo) / (hi - lo)) * (height - padT);
  const volTop = height + gapV;
  const vOf = (v: number) => (v / vmax) * volumeHeight;

  const activeIndex = activeId ? candles.findIndex((c) => c.id === activeId) : -1;
  const shownIndex = activeIndex >= 0 ? activeIndex : n - 1;
  const shown = candles[shownIndex];
  const prev = shownIndex > 0 ? candles[shownIndex - 1] : null;
  const last = candles[n - 1];
  const change = shown && prev ? ((shown.close - prev.close) / prev.close) * 100 : 0;

  const setActive = (id: string | null) => {
    if (id === activeId) return;
    if (activeProp === undefined) setInnerActive(id);
    onActiveIdChange?.(id);
    if (id && sound) playSound("tap", { pitch: 1.0, volume: 0.12 });
  };

  const indexFromPointer = (clientX: number) => {
    const rect = plotRef.current?.getBoundingClientRect();
    if (!rect || !n) return null;
    const rel = ((clientX - rect.left) / rect.width) * width - padL;
    return Math.max(0, Math.min(n - 1, Math.floor(rel / slot)));
  };
  const pointTo = (clientX: number) => {
    const i = indexFromPointer(clientX);
    setActive(i === null ? null : candles[i].id);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!n) return;
    const cur = activeIndex >= 0 ? activeIndex : n - 1;
    let next: number | null = cur;
    if (e.key === "ArrowRight") next = activeIndex < 0 ? n - 1 : Math.min(n - 1, cur + 1);
    else if (e.key === "ArrowLeft") next = activeIndex < 0 ? n - 1 : Math.max(0, cur - 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else if (e.key === "Escape") next = null;
    else return;
    e.preventDefault();
    setActive(next === null ? null : candles[next].id);
  };

  const describe = (c: Candle) =>
    `${c.label}，开 ${priceFormatter(c.open)}，高 ${priceFormatter(c.high)}，低 ${priceFormatter(c.low)}，收 ${priceFormatter(c.close)}，量 ${volumeFormatter(c.volume)}`;

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => lo + (hi - lo) * t);
  const grown = reduce || inView;
  const spring = reduce ? { duration: 0 } : SPRING_SMOOTH;
  const lastUp = last ? last.close >= last.open : true;

  return (
    <div
      ref={wrapRef}
      className={cn("w-full rounded-[16px] border border-line-strong bg-surface p-4 text-fg shadow-panel select-none", className)}
      {...props}
    >
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        {title && <div className="text-xs font-semibold tracking-tight text-fg">{title}</div>}
        {shown && (
          <div className="flex flex-wrap items-baseline gap-x-2.5 font-mono-num text-[10px] text-fg-muted" aria-hidden="true">
            <span className="text-fg-secondary">{shown.label}</span>
            <span>
              开 <span className="text-fg">{priceFormatter(shown.open)}</span>
            </span>
            <span>
              高 <span className="text-fg">{priceFormatter(shown.high)}</span>
            </span>
            <span>
              低 <span className="text-fg">{priceFormatter(shown.low)}</span>
            </span>
            <span>
              收 <span style={{ color: shown.close >= shown.open ? up : down }}>{priceFormatter(shown.close)}</span>
            </span>
            <span style={{ color: change >= 0 ? up : down }}>
              {change >= 0 ? "+" : ""}
              {change.toFixed(2)}%
            </span>
            <span>
              量 <span className="text-fg">{volumeFormatter(shown.volume)}</span>
            </span>
          </div>
        )}
      </div>

      <div
        ref={plotRef}
        role="slider"
        tabIndex={0}
        aria-label={title ? `${title} K 线` : "K 线图"}
        aria-valuemin={0}
        aria-valuemax={Math.max(0, n - 1)}
        aria-valuenow={shownIndex}
        aria-valuetext={shown ? describe(shown) : "无数据"}
        onKeyDown={onKeyDown}
        onBlur={() => setActive(null)}
        onPointerMove={(e) => {
          if (e.pointerType === "mouse" || gate.move(e)) pointTo(e.clientX);
        }}
        onPointerDown={(e) => gate.down(e, () => pointTo(e.clientX))}
        onPointerUp={(e) => {
          if (gate.up(e).tap) pointTo(e.clientX);
        }}
        onPointerCancel={() => gate.cancel()}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") setActive(null);
        }}
        className="relative w-full cursor-crosshair touch-pan-y rounded-[8px] outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
      >
        <svg width="100%" height={total} viewBox={`0 0 ${width} ${total}`} className="block" aria-hidden="true">
          {ticks.map((t, i) => (
            <g key={i}>
              <line x1={padL} x2={width - padR} y1={yOf(t)} y2={yOf(t)} stroke="var(--line-subtle)" strokeDasharray="2 3" />
              <text x={width - padR + 6} y={yOf(t) + 3} fill="var(--fg-muted)" className="font-mono-num text-[9px]">
                {priceFormatter(t)}
              </text>
            </g>
          ))}

          {candles.map((c, i) => {
            const rising = c.close >= c.open;
            const color = rising ? up : down;
            const top = yOf(Math.max(c.open, c.close));
            const bodyH = Math.max(1, Math.abs(yOf(c.open) - yOf(c.close)));
            const dim = activeIndex >= 0 && activeIndex !== i;
            const delay = reduce ? 0 : staggerDelay(i, n, 0.015, 0.5);
            return (
              <g key={c.id} opacity={dim ? 0.55 : 1} style={{ transition: "opacity 120ms ease-out" }}>
                <motion.line
                  x1={cx(i)}
                  x2={cx(i)}
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ y1: yOf(c.high), y2: yOf(c.low), opacity: grown ? 1 : 0 }}
                  transition={{ y1: spring, y2: spring, opacity: { ...EASE_OUT, delay: delay + 0.15 } }}
                  stroke={color}
                  strokeWidth={1}
                />
                <motion.rect
                  x={cx(i) - bodyW / 2}
                  width={bodyW}
                  rx={1}
                  initial={reduce ? false : { height: bodyH, scaleY: 0 }}
                  animate={{ y: top, height: bodyH, scaleY: grown ? 1 : 0 }}
                  transition={{ y: spring, height: spring, scaleY: reduce ? { duration: 0 } : { ...SPRING_SMOOTH, delay } }}
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                  fill={color}
                />
                {volumeHeight > 0 && (
                  <motion.rect
                    x={cx(i) - bodyW / 2}
                    width={bodyW}
                    initial={reduce ? false : { height: vOf(c.volume), scaleY: 0 }}
                    animate={{ y: volTop + volumeHeight - vOf(c.volume), height: vOf(c.volume), scaleY: grown ? 1 : 0 }}
                    transition={{ y: spring, height: spring, scaleY: reduce ? { duration: 0 } : { ...SPRING_SMOOTH, delay } }}
                    style={{ transformBox: "fill-box", transformOrigin: "bottom" }}
                    fill={color}
                    fillOpacity={0.38}
                  />
                )}
              </g>
            );
          })}

          {last && (
            <motion.g initial={false} animate={{ y: yOf(last.close) }} transition={reduce ? { duration: 0 } : SPRING_PROGRESS}>
              <line x1={padL} x2={width - padR} y1={0} y2={0} stroke={lastUp ? up : down} strokeDasharray="3 3" strokeOpacity={0.8} />
              <rect x={width - padR + 2} y={-8} width={padR - 4} height={16} rx={4} fill={lastUp ? up : down} />
              <text x={width - padR / 2} y={3.5} textAnchor="middle" fill="var(--fg-inverse)" className="font-mono-num text-[9px] font-semibold">
                {priceFormatter(last.close)}
              </text>
            </motion.g>
          )}

          {activeIndex >= 0 && shown && (
            <g>
              <line x1={cx(activeIndex)} x2={cx(activeIndex)} y1={padT} y2={volTop + volumeHeight} stroke="var(--fg-muted)" strokeDasharray="2 2" />
              <line x1={padL} x2={width - padR} y1={yOf(shown.close)} y2={yOf(shown.close)} stroke="var(--fg-muted)" strokeDasharray="2 2" />
              <rect x={width - padR + 2} y={yOf(shown.close) - 8} width={padR - 4} height={16} rx={4} fill="var(--bg-inverse)" />
              <text x={width - padR / 2} y={yOf(shown.close) + 3.5} textAnchor="middle" fill="var(--fg-inverse)" className="font-mono-num text-[9px]">
                {priceFormatter(shown.close)}
              </text>
            </g>
          )}

          {candles.map((c, i) => {
            const every = Math.ceil(n / Math.max(2, Math.floor(plotW / 64)));
            if (i % every !== 0) return null;
            return (
              <text key={c.id} x={cx(i)} y={total - 4} textAnchor="middle" fill={i === activeIndex ? "var(--fg-primary)" : "var(--fg-muted)"} className="font-mono-num text-[9px]">
                {c.label}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
