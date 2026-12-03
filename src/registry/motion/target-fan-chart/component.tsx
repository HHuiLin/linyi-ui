"use client";

import * as React from "react";
import { motion, useInView, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";
import { EASE_OUT, SPRING_MORPH, SPRING_PROGRESS, SPRING_SNAPPY, staggerDelay } from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useDragGate } from "@/lib/touch";

export interface PricePoint {
  /** 日期，升序 */
  date: string;
  price: number;
}

export type TargetKey = "high" | "mean" | "low";

export interface PriceTarget {
  key: TargetKey;
  price: number;
  /** 给出这一目标的分析师人数 */
  analysts?: number;
}

export type TrendColors = "red-up" | "green-up";

export interface TargetFanChartProps extends Omit<React.ComponentPropsWithRef<"div">, "children"> {
  history: PricePoint[];
  /** 最高、平均、最低三个目标 */
  targets: PriceTarget[];
  /** 当前价；不填取历史最后一个价格 */
  current?: number;
  title?: string;
  /** 目标价对应的时间，比如「12 个月」 */
  horizonLabel?: string;
  trend?: TrendColors;
  height?: number;
  priceFormatter?: (v: number) => string;
  /** 受控：选中的目标 */
  selected?: TargetKey | null;
  defaultSelected?: TargetKey | null;
  onSelectedChange?: (key: TargetKey | null) => void;
  /** 交互音效，默认开启 */
  sound?: boolean;
}

const TARGET_LABEL: Record<TargetKey, string> = { high: "最高目标", mean: "平均目标", low: "最低目标" };

/**
 * 目标价扇形图：历史价格之后接上最高、平均、最低三个目标价，画成从当前点展开的扇形区间。
 */
export function TargetFanChart({
  history,
  targets,
  current,
  title,
  horizonLabel = "12 个月",
  trend = "red-up",
  height = 240,
  priceFormatter = (v) => v.toFixed(2),
  selected: selectedProp,
  defaultSelected = null,
  onSelectedChange,
  sound = true,
  className,
  ...props
}: TargetFanChartProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const wrapRef = React.useRef<HTMLDivElement | null>(null);
  const plotRef = React.useRef<HTMLDivElement | null>(null);
  const inView = useInView(wrapRef, { once: true, amount: 0.3 });
  const visible = useInView(wrapRef, { amount: 0 });
  const gate = useDragGate(plotRef, "x");
  const [width, setWidth] = React.useState(520);
  const [innerSel, setInnerSel] = React.useState<TargetKey | null>(defaultSelected);
  const selected = selectedProp !== undefined ? selectedProp : innerSel;
  const [cursor, setCursor] = React.useState<number | null>(null);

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

  const byKey = React.useMemo(() => {
    const m: Partial<Record<TargetKey, PriceTarget>> = {};
    for (const t of targets) m[t.key] = t;
    return m;
  }, [targets]);
  const valid = history.length > 0 && byKey.high && byKey.mean && byKey.low;

  React.useEffect(() => {
    if (!valid && process.env.NODE_ENV !== "production") {
      console.warn("[TargetFanChart] 需要非空的 history，以及 high、mean、low 三个目标。");
    }
  }, [valid]);

  const up = trend === "red-up" ? "var(--chart-1)" : "var(--chart-2)";
  const down = trend === "red-up" ? "var(--chart-2)" : "var(--chart-1)";
  const now = current ?? history[history.length - 1]?.price ?? 0;
  const n = history.length;

  const padT = 14;
  const padB = 22;
  const padL = 8;
  const labelW = width < 420 ? 74 : 104;
  const plotRight = width - labelW;
  const splitX = padL + (plotRight - padL) * 0.62;

  const { lo, hi } = React.useMemo(() => {
    const all = [...history.map((p) => p.price), ...targets.map((t) => t.price), now];
    const l = Math.min(...all);
    const h = Math.max(...all);
    const pad = (h - l || 1) * 0.1;
    return { lo: l - pad, hi: h + pad };
  }, [history, targets, now]);

  const yOf = (p: number) => padT + (1 - (p - lo) / (hi - lo || 1)) * (height - padT - padB);
  const xOf = (i: number) => padL + (n <= 1 ? 0 : (i / (n - 1)) * (splitX - padL));
  const histPath = history.map((p, i) => `${i ? "L" : "M"} ${xOf(i).toFixed(1)} ${yOf(p.price).toFixed(1)}`).join(" ");
  const nowY = yOf(now);

  const colorOf = (k: TargetKey) => (k === "high" ? up : k === "low" ? down : "var(--chart-3)");
  const changeOf = (p: number) => ((p - now) / (now || 1)) * 100;

  const setSelected = (k: TargetKey | null) => {
    if (selectedProp === undefined) setInnerSel(k);
    onSelectedChange?.(k);
    if (sound) playSound("toggle", { on: k !== null, volume: 0.2 });
  };

  const indexFromPointer = (clientX: number) => {
    const rect = plotRef.current?.getBoundingClientRect();
    if (!rect || !n) return null;
    const rel = ((clientX - rect.left) / rect.width) * width;
    if (rel > splitX + 12) return null;
    return Math.max(0, Math.min(n - 1, Math.round(((rel - padL) / (splitX - padL)) * (n - 1))));
  };
  const pointTo = (clientX: number) => {
    const i = indexFromPointer(clientX);
    if (i !== cursor) {
      setCursor(i);
      if (i !== null && sound) playSound("tap", { pitch: 0.9 + (i / Math.max(1, n - 1)) * 0.3, volume: 0.12 });
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!n) return;
    const cur = cursor ?? n - 1;
    let next: number | null = cur;
    if (e.key === "ArrowRight") next = cursor === null ? n - 1 : Math.min(n - 1, cur + 1);
    else if (e.key === "ArrowLeft") next = cursor === null ? n - 1 : Math.max(0, cur - 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else if (e.key === "Escape") next = null;
    else return;
    e.preventDefault();
    setCursor(next);
  };

  if (!valid) {
    return (
      <div className={cn("w-full rounded-[16px] border border-dashed border-line-strong bg-surface p-6 text-center text-xs text-fg-muted", className)} {...props}>
        缺少历史价格或目标价，暂时无法绘制。
      </div>
    );
  }

  const order: TargetKey[] = ["high", "mean", "low"];
  // 投射线：从当前点水平出发，再弯向目标，越往后越分开
  const cx1 = splitX + (plotRight - splitX) * 0.5;
  const curveTo = (price: number) => `C ${cx1.toFixed(1)} ${nowY.toFixed(1)}, ${cx1.toFixed(1)} ${yOf(price).toFixed(1)}, ${plotRight} ${yOf(price).toFixed(1)}`;
  const projection = (price: number) => `M ${splitX} ${nowY} ${curveTo(price)}`;
  const lowY = yOf(byKey.low!.price);
  const fan = `M ${splitX} ${nowY} ${curveTo(byKey.high!.price)} L ${plotRight} ${lowY.toFixed(1)} C ${cx1.toFixed(1)} ${lowY.toFixed(1)}, ${cx1.toFixed(1)} ${nowY.toFixed(1)}, ${splitX} ${nowY} Z`;
  const drawn = reduce || inView;
  const point = cursor !== null ? history[cursor] : null;
  const meanUp = changeOf(byKey.mean!.price);

  return (
    <div
      ref={wrapRef}
      className={cn("w-full rounded-[16px] border border-line-strong bg-surface p-4 text-fg shadow-panel select-none", className)}
      {...props}
    >
      <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
        <div>
          {title && <div className="text-xs font-semibold tracking-tight text-fg">{title}</div>}
          <div className="mt-1 flex items-baseline gap-2 font-mono-num">
            <span className="text-xl font-semibold text-fg">{priceFormatter(point?.price ?? now)}</span>
            <span className="text-[11px] text-fg-muted">{point ? point.date : "当前价"}</span>
          </div>
        </div>
        <div className="text-right text-[11px] text-fg-muted">
          较平均目标
          <span className="ml-1 font-mono-num font-semibold" style={{ color: meanUp >= 0 ? up : down }}>
            {meanUp >= 0 ? "+" : ""}
            {meanUp.toFixed(1)}%
          </span>
          <div className="text-[10px]">{horizonLabel}目标</div>
        </div>
      </div>

      <div className="relative">
        <div
          ref={plotRef}
          role="slider"
          tabIndex={0}
          aria-label={title ? `${title}历史价格` : "历史价格"}
          aria-valuemin={0}
          aria-valuemax={Math.max(0, n - 1)}
          aria-valuenow={cursor ?? n - 1}
          aria-valuetext={point ? `${point.date}，${priceFormatter(point.price)}` : `当前价 ${priceFormatter(now)}`}
          onKeyDown={onKeyDown}
          onBlur={() => setCursor(null)}
          onPointerMove={(e) => {
            if (e.pointerType === "mouse" || gate.move(e)) pointTo(e.clientX);
          }}
          onPointerDown={(e) => gate.down(e, () => pointTo(e.clientX))}
          onPointerUp={(e) => {
            if (gate.up(e).tap) pointTo(e.clientX);
          }}
          onPointerCancel={() => gate.cancel()}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") setCursor(null);
          }}
          className="relative w-full cursor-crosshair touch-pan-y rounded-[8px] outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="block overflow-visible" aria-hidden="true">
            <line x1={splitX} x2={splitX} y1={padT - 6} y2={height - padB} stroke="var(--line-strong)" strokeDasharray="2 3" />
            <text x={splitX - 4} y={height - 6} textAnchor="end" fill="var(--fg-muted)" className="text-[10px]">
              {history[0]?.date} — 今天
            </text>
            <text x={plotRight} y={height - 6} textAnchor="end" fill="var(--fg-muted)" className="text-[10px]">
              {horizonLabel}后
            </text>

            <motion.path
              d={fan}
              fill="var(--chart-3)"
              fillOpacity={0.12}
              initial={reduce ? false : { clipPath: `inset(0 100% 0 0)` }}
              animate={{ clipPath: drawn ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)" }}
              transition={reduce ? { duration: 0 } : { ...SPRING_MORPH, delay: 0.7 }}
              style={{ transformBox: "fill-box" }}
            />
            {order.map((k, i) => {
              const t = byKey[k]!;
              const on = selected === k;
              const dim = selected !== null && !on;
              return (
                <motion.path
                  key={k}
                  d={projection(t.price)}
                  fill="none"
                  stroke={colorOf(k)}
                  strokeWidth={on ? 2.2 : 1.4}
                  strokeDasharray={on ? undefined : "4 4"}
                  initial={reduce ? false : { pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: drawn ? 1 : 0, opacity: drawn ? (dim ? 0.3 : 1) : 0 }}
                  transition={reduce ? { duration: 0 } : { pathLength: { ...EASE_OUT, duration: 0.5, delay: 0.75 + staggerDelay(i, 3, 0.08) }, opacity: EASE_OUT }}
                />
              );
            })}

            <motion.path
              d={histPath}
              fill="none"
              stroke="var(--fg-primary)"
              strokeWidth={1.8}
              strokeLinejoin="round"
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: drawn ? 1 : 0 }}
              transition={reduce ? { duration: 0 } : { ...EASE_OUT, duration: 0.7 }}
            />

            {!reduce && visible && (
              <motion.circle
                cx={splitX}
                cy={nowY}
                fill="var(--accent)"
                initial={{ r: 5, opacity: 0.45 }}
                animate={{ r: 14, opacity: 0 }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
              />
            )}
            <circle cx={splitX} cy={nowY} r={4.5} fill="var(--accent)" stroke="var(--bg-surface)" strokeWidth={2} />

            {point && cursor !== null && (
              <motion.g initial={false} animate={{ x: xOf(cursor) }} transition={reduce ? { duration: 0 } : SPRING_PROGRESS}>
                <line x1={0} x2={0} y1={padT} y2={height - padB} stroke="var(--fg-muted)" strokeDasharray="2 2" />
                <circle cx={0} cy={yOf(point.price)} r={4} fill="var(--bg-surface)" stroke="var(--fg-primary)" strokeWidth={2} />
              </motion.g>
            )}
          </svg>
        </div>

        <div className="pointer-events-none absolute inset-y-0 right-0" style={{ width: labelW }}>
          {order.map((k, i) => {
            const t = byKey[k]!;
            const ch = changeOf(t.price);
            const on = selected === k;
            return (
              <motion.button
                key={k}
                type="button"
                aria-pressed={on}
                aria-label={`${TARGET_LABEL[k]} ${priceFormatter(t.price)}，较当前${ch >= 0 ? "上涨" : "下跌"} ${Math.abs(ch).toFixed(1)}%${t.analysts ? `，${t.analysts} 位分析师` : ""}`}
                onClick={() => setSelected(on ? null : k)}
                initial={reduce ? false : { opacity: 0, x: -6 }}
                animate={{ opacity: drawn ? (selected && !on ? 0.5 : 1) : 0, x: 0, scale: on ? 1.04 : 1 }}
                transition={reduce ? { duration: 0 } : { ...SPRING_SNAPPY, delay: drawn ? 0.9 + staggerDelay(i, 3, 0.08) : 0 }}
                className={cn(
                  "pointer-events-auto absolute left-1.5 -translate-y-1/2 rounded-[8px] border px-1.5 py-0.5 text-left outline-none touch-manipulation focus-visible:ring-2 focus-visible:ring-accent",
                  on ? "border-line-strong bg-surface-active shadow-panel" : "border-transparent bg-surface/80 hover:border-line"
                )}
                style={{ top: yOf(t.price) }}
              >
                <span className="block text-[9px] text-fg-muted">{TARGET_LABEL[k]}</span>
                <span className="block font-mono-num text-[11px] font-semibold" style={{ color: colorOf(k) }}>
                  {priceFormatter(t.price)}
                  <span className="ml-1 text-[9px] font-normal text-fg-muted">
                    {ch >= 0 ? "+" : ""}
                    {ch.toFixed(0)}%
                  </span>
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
