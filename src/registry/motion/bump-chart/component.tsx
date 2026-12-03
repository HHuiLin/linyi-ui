"use client";

import * as React from "react";
import { motion, useInView, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";
import { EASE_OUT, SPRING_SMOOTH, SPRING_SNAPPY, staggerDelay } from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useDragGate } from "@/lib/touch";

export interface BumpSeries {
  /** 稳定的唯一标识，换数据时靠它让线移动而不是重画 */
  key: string;
  label: string;
  /** 取第几号图表色，1 到 8 */
  colorIndex?: number;
  /** 与 periods 等长的名次，1 为第一；null 表示这一期没上榜，线在这里断开 */
  ranks: (number | null)[];
}

export interface BumpChartProps extends Omit<React.ComponentPropsWithRef<"div">, "children"> {
  periods: string[];
  series: BumpSeries[];
  title?: string;
  subtitle?: string;
  /** 每个名次的行高 */
  rowHeight?: number;
  /** 受控：钉住的系列 */
  activeKey?: string | null;
  defaultActiveKey?: string | null;
  onActiveKeyChange?: (key: string | null) => void;
  /** 交互音效，默认开启 */
  sound?: boolean;
}

const chartColor = (index: number) => `var(--chart-${(((index - 1) % 8) + 8) % 8 + 1})`;

function bumpPath(pts: { x: number; y: number }[]) {
  if (!pts.length) return "";
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const mx = (a.x + b.x) / 2;
    d += ` C ${mx.toFixed(1)} ${a.y.toFixed(1)}, ${mx.toFixed(1)} ${b.y.toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  }
  return d;
}

/**
 * 排名变化图：曲线连起每期名次，悬停孤立一条，点击钉住；方向键逐期读出名次和升降。
 */
export function BumpChart({
  periods,
  series,
  title,
  subtitle,
  rowHeight = 34,
  activeKey: activeProp,
  defaultActiveKey = null,
  onActiveKeyChange,
  sound = true,
  className,
  ...props
}: BumpChartProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const wrapRef = React.useRef<HTMLDivElement | null>(null);
  const plotRef = React.useRef<HTMLDivElement | null>(null);
  const inView = useInView(wrapRef, { once: true, amount: 0.3 });
  const gate = useDragGate(plotRef, "x");
  const [width, setWidth] = React.useState(520);
  const [innerPinned, setInnerPinned] = React.useState<string | null>(defaultActiveKey);
  const pinned = activeProp !== undefined ? activeProp : innerPinned;
  const [hoverKey, setHoverKey] = React.useState<string | null>(null);
  const [period, setPeriod] = React.useState<number | null>(null);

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

  // 重复 key 只留第一个
  const list = React.useMemo(() => {
    const seen = new Set<string>();
    return series.filter((s) => (seen.has(s.key) ? false : (seen.add(s.key), true)));
  }, [series]);

  const n = periods.length;
  const maxRank = Math.max(1, ...list.flatMap((s) => s.ranks.filter((r): r is number => typeof r === "number")));
  const narrow = width < 420;
  const gutter = narrow ? 40 : 64;
  const padT = 22;
  const height = padT + maxRank * rowHeight + 8;
  const plotW = Math.max(120, width - gutter * 2);
  const xs = periods.map((_, i) => gutter + (n <= 1 ? plotW / 2 : (i / (n - 1)) * plotW));
  const yOf = (r: number) => padT + (r - 0.5) * rowHeight;

  const focusKey = hoverKey ?? pinned;

  const geometry = list.map((s, i) => {
    const color = chartColor(s.colorIndex ?? i + 1);
    const segs: { x: number; y: number }[][] = [];
    let cur: { x: number; y: number }[] = [];
    s.ranks.slice(0, n).forEach((r, j) => {
      if (typeof r !== "number") {
        if (cur.length) segs.push(cur);
        cur = [];
      } else cur.push({ x: xs[j], y: yOf(r) });
    });
    if (cur.length) segs.push(cur);
    return { s, color, d: segs.map(bumpPath).join(" ") };
  });

  const setPinned = (key: string | null) => {
    if (activeProp === undefined) setInnerPinned(key);
    onActiveKeyChange?.(key);
    if (sound) playSound("toggle", { on: key !== null, volume: 0.2 });
  };

  const choosePeriod = (i: number | null) => {
    if (i === period) return;
    setPeriod(i);
    if (i !== null && sound) playSound("tap", { pitch: 0.9 + (i / Math.max(1, n - 1)) * 0.3, volume: 0.16 });
  };

  const indexFromPointer = (clientX: number) => {
    const rect = plotRef.current?.getBoundingClientRect();
    if (!rect || !n) return null;
    const rel = ((clientX - rect.left) / rect.width) * width;
    let best = 0;
    xs.forEach((x, i) => {
      if (Math.abs(x - rel) < Math.abs(xs[best] - rel)) best = i;
    });
    return best;
  };

  const delta = (s: BumpSeries, i: number) => {
    const now = s.ranks[i];
    const prev = i > 0 ? s.ranks[i - 1] : null;
    if (typeof now !== "number" || typeof prev !== "number") return 0;
    return prev - now;
  };

  const valueText =
    period === null
      ? "未选中期"
      : `${periods[period]}：` +
        list
          .filter((s) => typeof s.ranks[period] === "number")
          .sort((a, b) => (a.ranks[period] as number) - (b.ranks[period] as number))
          .map((s) => {
            const d = delta(s, period);
            return `${s.label} 第 ${s.ranks[period]}${d > 0 ? `，上升 ${d} 名` : d < 0 ? `，下降 ${-d} 名` : ""}`;
          })
          .join("；");

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!n) return;
    const cur = period ?? n - 1;
    let next: number | null = cur;
    if (e.key === "ArrowRight") next = period === null ? n - 1 : Math.min(n - 1, cur + 1);
    else if (e.key === "ArrowLeft") next = period === null ? n - 1 : Math.max(0, cur - 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else if (e.key === "Escape") {
      next = null;
      if (pinned) setPinned(null);
    } else return;
    e.preventDefault();
    choosePeriod(next);
  };

  const drawn = reduce || inView;
  const morph = reduce ? { duration: 0 } : { ...EASE_OUT, duration: 0.45 };

  return (
    <div
      ref={wrapRef}
      className={cn("w-full rounded-[16px] border border-line-strong bg-surface p-4 text-fg shadow-panel select-none", className)}
      {...props}
    >
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div>
          {title && <div className="text-xs font-semibold tracking-tight text-fg">{title}</div>}
          {subtitle && <div className="mt-0.5 text-[11px] text-fg-muted">{subtitle}</div>}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {geometry.map((g) => (
            <button
              key={g.s.key}
              type="button"
              aria-pressed={pinned === g.s.key}
              onClick={() => setPinned(pinned === g.s.key ? null : g.s.key)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setHoverKey(g.s.key)}
              onPointerLeave={() => setHoverKey(null)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-pill border px-2 py-0.5 text-[11px] transition-colors touch-manipulation",
                pinned === g.s.key ? "border-line-strong bg-surface-active text-fg" : "border-line bg-surface-2 text-fg-secondary hover:text-fg"
              )}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: g.color }} aria-hidden="true" />
              {g.s.label}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={plotRef}
        role="slider"
        tabIndex={0}
        aria-label={title ? `${title}排名变化` : "排名变化图"}
        aria-valuemin={0}
        aria-valuemax={Math.max(0, n - 1)}
        aria-valuenow={period ?? Math.max(0, n - 1)}
        aria-valuetext={valueText}
        onKeyDown={onKeyDown}
        onBlur={() => choosePeriod(null)}
        onPointerMove={(e) => {
          if (e.pointerType !== "touch" || gate.move(e)) choosePeriod(indexFromPointer(e.clientX));
        }}
        onPointerDown={(e) => gate.down(e, () => choosePeriod(indexFromPointer(e.clientX)))}
        onPointerUp={(e) => {
          if (gate.up(e).tap) choosePeriod(indexFromPointer(e.clientX));
        }}
        onPointerCancel={() => gate.cancel()}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") {
            choosePeriod(null);
            setHoverKey(null);
          }
        }}
        className="relative w-full touch-pan-y rounded-[10px] outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
      >
        <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="block overflow-visible" aria-hidden="true">
          {periods.map((p, i) => (
            <g key={`${p}-${i}`}>
              <line x1={xs[i]} x2={xs[i]} y1={padT - 4} y2={height - 4} stroke={period === i ? "var(--line-strong)" : "var(--line-subtle)"} strokeDasharray="2 3" />
              <text x={xs[i]} y={11} textAnchor="middle" fill={period === i ? "var(--fg-primary)" : "var(--fg-muted)"} className="text-[10px]">
                {p}
              </text>
            </g>
          ))}

          {geometry.map((g, gi) => {
            const dim = focusKey !== null && focusKey !== g.s.key;
            const on = focusKey === g.s.key;
            const first = g.s.ranks.findIndex((r) => typeof r === "number");
            const lastIdx = g.s.ranks.length - 1 - [...g.s.ranks].reverse().findIndex((r) => typeof r === "number");
            return (
              <g
                key={g.s.key}
                opacity={dim ? 0.15 : 1}
                style={{ transition: "opacity 160ms ease-out" }}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHoverKey(g.s.key)}
                onClick={() => setPinned(pinned === g.s.key ? null : g.s.key)}
                className="cursor-pointer"
              >
                <path d={g.d} fill="none" stroke="transparent" strokeWidth={14} />
                <motion.path
                  initial={reduce ? false : { pathLength: 0 }}
                  animate={{ d: g.d, pathLength: drawn ? 1 : 0 }}
                  transition={{ d: morph, pathLength: reduce ? { duration: 0 } : { ...EASE_OUT, duration: 0.7, delay: staggerDelay(gi, geometry.length, 0.08) } }}
                  fill="none"
                  stroke={g.color}
                  strokeWidth={on ? 4 : 2.5}
                  strokeLinecap="round"
                />
                {g.s.ranks.slice(0, n).map((r, j) => {
                  if (typeof r !== "number") return null;
                  const d = delta(g.s, j);
                  return (
                    <motion.g
                      key={j}
                      initial={reduce ? false : { opacity: 0, scale: 0.4 }}
                      animate={{ x: xs[j], y: yOf(r), opacity: drawn ? 1 : 0, scale: drawn ? 1 : 0.4 }}
                      transition={
                        reduce
                          ? { duration: 0 }
                          : { x: SPRING_SMOOTH, y: SPRING_SMOOTH, default: { ...SPRING_SNAPPY, delay: 0.25 + staggerDelay(j, n, 0.05) } }
                      }
                    >
                      <circle r={9} fill="var(--bg-surface)" stroke={g.color} strokeWidth={2} />
                      <text y={3.5} textAnchor="middle" fill="var(--fg-primary)" className="font-mono-num text-[10px] font-semibold">
                        {r}
                      </text>
                      {period === j && d !== 0 && (
                        <text x={12} y={-8} fill={d > 0 ? "var(--chart-1)" : "var(--chart-2)"} className="font-mono-num text-[9px] font-semibold">
                          {d > 0 ? `↑${d}` : `↓${-d}`}
                        </text>
                      )}
                    </motion.g>
                  );
                })}
                {first >= 0 && (
                  <motion.text
                    initial={false}
                    animate={{ y: yOf(g.s.ranks[first] as number) + 3.5 }}
                    transition={reduce ? { duration: 0 } : SPRING_SMOOTH}
                    x={xs[first] - 14}
                    textAnchor="end"
                    fill="var(--fg-secondary)"
                    className="text-[10px]"
                  >
                    {narrow ? g.s.label.slice(0, 2) : g.s.label}
                  </motion.text>
                )}
                {lastIdx >= 0 && lastIdx < g.s.ranks.length && (
                  <motion.text
                    initial={false}
                    animate={{ y: yOf(g.s.ranks[lastIdx] as number) + 3.5 }}
                    transition={reduce ? { duration: 0 } : SPRING_SMOOTH}
                    x={xs[lastIdx] + 14}
                    fill={on ? "var(--fg-primary)" : "var(--fg-secondary)"}
                    className="text-[10px] font-medium"
                  >
                    {narrow ? g.s.label.slice(0, 2) : g.s.label}
                  </motion.text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <table className="sr-only">
        <caption>{title ?? "排名变化"}名次表</caption>
        <thead>
          <tr>
            <th scope="col">对象</th>
            {periods.map((p, i) => (
              <th key={`${p}-${i}`} scope="col">
                {p}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {list.map((s) => (
            <tr key={s.key}>
              <th scope="row">{s.label}</th>
              {periods.map((p, i) => (
                <td key={`${p}-${i}`}>{typeof s.ranks[i] === "number" ? `第 ${s.ranks[i]}` : "未上榜"}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
