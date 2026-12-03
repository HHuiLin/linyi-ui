"use client";

import * as React from "react";
import { AnimatePresence, LayoutGroup, motion, useInView, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";
import { EASE_LEAVE, EASE_OUT, SPRING_PROGRESS, SPRING_SMOOTH, staggerDelay } from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useDragGate } from "@/lib/touch";

export interface CompositionSeries {
  key: string;
  label: string;
  /** 取第几号图表色，1 到 8 */
  colorIndex?: number;
  /** 与 periods 等长的非负原值；null 为缺失 */
  values: (number | null)[];
}

export type CompositionView = "bar" | "area";

export interface CompositionChartProps extends Omit<React.ComponentPropsWithRef<"div">, "children"> {
  periods: string[];
  series: CompositionSeries[];
  title?: string;
  /** 视图：百分之百堆叠柱或堆叠面积 */
  view?: CompositionView;
  defaultView?: CompositionView;
  onViewChange?: (view: CompositionView) => void;
  /** 受控：当前期序号，默认最后一期 */
  period?: number;
  defaultPeriod?: number;
  onPeriodChange?: (period: number) => void;
  height?: number;
  valueFormatter?: (value: number) => string;
  /** 交互音效，默认开启 */
  sound?: boolean;
}

const chartColor = (index: number) => `var(--chart-${(((index - 1) % 8) + 8) % 8 + 1})`;

/**
 * 构成占比图：每期归一到百分之百，柱形和面积两种视图，读数按占比排序并给出原值。
 */
export function CompositionChart({
  periods,
  series,
  title,
  view: viewProp,
  defaultView = "bar",
  onViewChange,
  period: periodProp,
  defaultPeriod,
  onPeriodChange,
  height = 220,
  valueFormatter = (v) => v.toLocaleString("zh-CN"),
  sound = true,
  className,
  ...props
}: CompositionChartProps) {
  const uid = React.useId();
  const reduce = useReducedMotionConfig() ?? false;
  const wrapRef = React.useRef<HTMLDivElement | null>(null);
  const plotRef = React.useRef<HTMLDivElement | null>(null);
  const inView = useInView(wrapRef, { once: true, amount: 0.3 });
  const gate = useDragGate(plotRef, "x");
  const [width, setWidth] = React.useState(480);
  const n = periods.length;
  const [innerView, setInnerView] = React.useState<CompositionView>(defaultView);
  const view = viewProp ?? innerView;
  const [innerPeriod, setInnerPeriod] = React.useState(defaultPeriod ?? Math.max(0, n - 1));
  const period = Math.min(Math.max(0, periodProp ?? innerPeriod), Math.max(0, n - 1));
  const [focusKey, setFocusKey] = React.useState<string | null>(null);
  const [pinned, setPinned] = React.useState<string | null>(null);
  const highlight = focusKey ?? pinned;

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

  const padL = 34;
  const padR = 6;
  const padT = 6;
  const padB = 22;
  const plotW = Math.max(120, width - padL - padR);
  const plotH = Math.max(80, height - padT - padB);
  const slot = plotW / Math.max(1, n);
  const barW = Math.min(36, slot * 0.62);
  const cx = (i: number) => padL + slot * (i + 0.5);
  const yOf = (share: number) => padT + (1 - share) * plotH;

  const totals = periods.map((_, i) => series.reduce((s, x) => s + Math.max(0, x.values[i] ?? 0), 0));
  // 每期各系列的累计起止（0 到 1）
  const stacks = periods.map((_, i) => {
    let acc = 0;
    return series.map((s) => {
      const v = Math.max(0, s.values[i] ?? 0);
      const share = totals[i] > 0 ? v / totals[i] : 0;
      const seg = { from: acc, to: acc + share, share, raw: s.values[i] };
      acc += share;
      return seg;
    });
  });

  const setPeriod = (i: number) => {
    const next = Math.max(0, Math.min(n - 1, i));
    if (next === period) return;
    if (periodProp === undefined) setInnerPeriod(next);
    onPeriodChange?.(next);
    if (sound) playSound("tap", { pitch: 0.9 + (next / Math.max(1, n - 1)) * 0.3, volume: 0.16 });
  };

  const setView = (v: CompositionView) => {
    if (v === view) return;
    if (viewProp === undefined) setInnerView(v);
    onViewChange?.(v);
    if (sound) playSound("toggle", { on: v === "area", volume: 0.2 });
  };

  const indexFromPointer = (clientX: number) => {
    const rect = plotRef.current?.getBoundingClientRect();
    if (!rect || !n) return period;
    const rel = ((clientX - rect.left) / rect.width) * width - padL;
    return Math.max(0, Math.min(n - 1, Math.floor(rel / slot)));
  };

  const readout = series
    .map((s, i) => ({ s, i, ...stacks[period]?.[i] }))
    .filter((r) => r.raw !== null && r.raw !== undefined)
    .sort((a, b) => (b.share ?? 0) - (a.share ?? 0));

  const valueText =
    totals[period] > 0
      ? `${periods[period]}：${readout.map((r) => `${r.s.label} ${((r.share ?? 0) * 100).toFixed(1)}%`).join("，")}`
      : `${periods[period]}：无数据`;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") setPeriod(period + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") setPeriod(period - 1);
    else if (e.key === "Home") setPeriod(0);
    else if (e.key === "End") setPeriod(n - 1);
    else if (e.key === "Escape") setPinned(null);
    else return;
    e.preventDefault();
  };

  const areaPaths = series.map((s, si) => {
    const tops: string[] = [];
    const bottoms: string[] = [];
    periods.forEach((_, i) => {
      if (totals[i] <= 0) return;
      const seg = stacks[i][si];
      tops.push(`${cx(i).toFixed(1)} ${yOf(seg.to).toFixed(1)}`);
      bottoms.unshift(`${cx(i).toFixed(1)} ${yOf(seg.from).toFixed(1)}`);
    });
    return tops.length ? `M ${tops.join(" L ")} L ${bottoms.join(" L ")} Z` : "";
  });

  const grown = reduce || inView;
  const spring = reduce ? { duration: 0 } : SPRING_SMOOTH;

  return (
    <div
      ref={wrapRef}
      className={cn("w-full rounded-[16px] border border-line-strong bg-surface p-4 text-fg shadow-panel select-none", className)}
      {...props}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        {title && <div className="text-xs font-semibold tracking-tight text-fg">{title}</div>}
        <div role="group" aria-label="视图" className="inline-flex rounded-pill border border-line bg-well/60 p-0.5 text-[11px]">
          {(["bar", "area"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={cn(
                "relative rounded-pill px-2.5 py-0.5 touch-manipulation",
                view === v ? "text-fg" : "text-fg-muted hover:text-fg"
              )}
            >
              {view === v && (
                <motion.span
                  layoutId={reduce ? undefined : `${uid}-view`}
                  className="absolute inset-0 rounded-pill bg-surface shadow-panel"
                  transition={SPRING_SMOOTH}
                />
              )}
              <span className="relative">{v === "bar" ? "柱形" : "面积"}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_10.5rem]">
        <div
          ref={plotRef}
          role="slider"
          tabIndex={0}
          aria-label={title ? `${title}构成占比` : "构成占比图"}
          aria-valuemin={0}
          aria-valuemax={Math.max(0, n - 1)}
          aria-valuenow={period}
          aria-valuetext={valueText}
          onKeyDown={onKeyDown}
          onPointerMove={(e) => {
            if (e.pointerType === "mouse" || gate.move(e)) setPeriod(indexFromPointer(e.clientX));
          }}
          onPointerDown={(e) => gate.down(e, () => setPeriod(indexFromPointer(e.clientX)))}
          onPointerUp={(e) => {
            if (gate.up(e).tap) setPeriod(indexFromPointer(e.clientX));
          }}
          onPointerCancel={() => gate.cancel()}
          className="relative min-w-0 touch-pan-y rounded-[10px] outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="block" aria-hidden="true">
            {[0, 0.25, 0.5, 0.75, 1].map((t) => (
              <g key={t}>
                <line x1={padL} x2={width - padR} y1={yOf(t)} y2={yOf(t)} stroke="var(--line-subtle)" strokeDasharray={t === 0 ? undefined : "2 3"} />
                <text x={padL - 5} y={yOf(t) + 3} textAnchor="end" fill="var(--fg-muted)" className="font-mono-num text-[9px]">
                  {t * 100}%
                </text>
              </g>
            ))}

            <motion.rect
              initial={false}
              animate={{ x: cx(period) - Math.min(slot, barW + 14) / 2 }}
              transition={reduce ? { duration: 0 } : SPRING_PROGRESS}
              y={padT - 3}
              width={Math.min(slot, barW + 14)}
              height={plotH + 6}
              rx={8}
              fill="var(--surface-hover)"
            />

            <AnimatePresence initial={false}>
              {view === "bar" ? (
                <motion.g key="bar" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: EASE_LEAVE }} transition={EASE_OUT}>
                  {periods.map((p, i) =>
                    totals[i] <= 0 ? (
                      <rect key={`${p}-${i}`} x={cx(i) - barW / 2} y={padT} width={barW} height={plotH} rx={4} fill="none" stroke="var(--line-strong)" strokeDasharray="3 3" />
                    ) : (
                      series.map((s, si) => {
                        const seg = stacks[i][si];
                        const dim = highlight !== null && highlight !== s.key;
                        return (
                          <motion.rect
                            key={`${s.key}-${i}`}
                            x={cx(i) - barW / 2}
                            width={barW}
                            initial={reduce ? false : { y: yOf(0), height: 0 }}
                            animate={{
                              y: grown ? yOf(seg.to) : yOf(0),
                              height: grown ? Math.max(0, (seg.to - seg.from) * plotH - 1.5) : 0,
                              opacity: dim ? 0.25 : 1,
                            }}
                            transition={{ ...spring, delay: reduce ? 0 : staggerDelay(i * series.length + si, n * series.length, 0.012, 0.5) }}
                            rx={2}
                            fill={chartColor(s.colorIndex ?? si + 1)}
                          />
                        );
                      })
                    )
                  )}
                </motion.g>
              ) : (
                <motion.g key="area" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: EASE_LEAVE }} transition={EASE_OUT}>
                  {series.map((s, si) => (
                    <motion.path
                      key={s.key}
                      initial={false}
                      animate={{ d: areaPaths[si], opacity: highlight !== null && highlight !== s.key ? 0.25 : 0.88 }}
                      transition={reduce ? { duration: 0 } : { ...EASE_OUT, duration: 0.45 }}
                      fill={chartColor(s.colorIndex ?? si + 1)}
                      stroke="var(--bg-surface)"
                      strokeWidth={1}
                    />
                  ))}
                </motion.g>
              )}
            </AnimatePresence>

            {periods.map((p, i) => {
              const every = Math.ceil(n / Math.max(2, Math.floor(plotW / 40)));
              if (i % every !== 0 && i !== n - 1) return null;
              return (
                <text key={`${p}-${i}`} x={cx(i)} y={height - 6} textAnchor="middle" fill={i === period ? "var(--fg-primary)" : "var(--fg-muted)"} className="text-[10px]">
                  {p}
                </text>
              );
            })}
          </svg>
        </div>

        <div className="min-w-0">
          <div className="mb-1.5 flex items-baseline justify-between text-[11px]">
            <span className="font-medium text-fg">{periods[period]}</span>
            <span className="font-mono-num text-fg-muted">合计 {valueFormatter(totals[period] ?? 0)}</span>
          </div>
          {totals[period] > 0 ? (
            <LayoutGroup>
              <ul className="space-y-0.5">
                {readout.map((r) => (
                  <motion.li key={r.s.key} layout={!reduce} transition={SPRING_SMOOTH}>
                    <button
                      type="button"
                      aria-pressed={pinned === r.s.key}
                      onClick={() => setPinned(pinned === r.s.key ? null : r.s.key)}
                      onPointerEnter={(e) => e.pointerType === "mouse" && setFocusKey(r.s.key)}
                      onPointerLeave={() => setFocusKey(null)}
                      onFocus={() => setFocusKey(r.s.key)}
                      onBlur={() => setFocusKey(null)}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-[6px] px-1.5 py-1 text-[11px] outline-none touch-manipulation focus-visible:ring-2 focus-visible:ring-accent/60",
                        pinned === r.s.key ? "bg-surface-active" : "hover:bg-surface-hover"
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-1.5 text-fg-secondary">
                        <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: chartColor(r.s.colorIndex ?? r.i + 1) }} aria-hidden="true" />
                        <span className="truncate">{r.s.label}</span>
                      </span>
                      <span className="flex items-baseline gap-1.5 font-mono-num">
                        <span className="text-[10px] text-fg-muted">{valueFormatter(r.raw as number)}</span>
                        <span className="w-11 text-right font-medium text-fg">{((r.share ?? 0) * 100).toFixed(1)}%</span>
                      </span>
                    </button>
                  </motion.li>
                ))}
              </ul>
            </LayoutGroup>
          ) : (
            <div className="rounded-[8px] border border-dashed border-line-strong px-2 py-3 text-center text-[11px] text-fg-muted">这一期没有数据</div>
          )}
        </div>
      </div>
    </div>
  );
}
