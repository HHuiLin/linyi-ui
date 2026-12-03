"use client";

import * as React from "react";
import { motion, useInView, useMotionValue, useReducedMotionConfig, useSpring } from "motion/react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { EASE_OUT, FADE_REDUCED_IN, SPRING_PROGRESS } from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useDragGate } from "@/lib/touch";

export type LineChartCurve = "linear" | "smooth" | "step";

export interface LineChartSeries {
  /** 系列唯一标识 */
  key: string;
  /** 图例与读数里的名称 */
  label: string;
  /** 取第几号图表色，1 到 8；不填按顺序取 */
  colorIndex?: number;
  /** 与 categories 等长；null 表示这一期没有数据，线在这里断开 */
  values: (number | null)[];
}

export const lineChartVariants = cva(
  "w-full rounded-[16px] border border-line-strong p-4 text-fg shadow-panel select-none",
  {
    variants: {
      variant: {
        surface: "bg-surface",
        well: "bg-well/55 border-line-well shadow-none",
      },
    },
    defaultVariants: { variant: "surface" },
  }
);

export interface LineChartProps
  extends Omit<React.ComponentPropsWithRef<"div">, "children">,
    VariantProps<typeof lineChartVariants> {
  /** 横轴类目 */
  categories: string[];
  /** 折线系列 */
  series: LineChartSeries[];
  title?: string;
  subtitle?: string;
  /** 走线：直线、平滑或阶梯 */
  curve?: LineChartCurve;
  /** 线下填充渐变 */
  area?: boolean;
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  /** 加载中：显示脉冲占位线 */
  loading?: boolean;
  /** 数值格式化 */
  valueFormatter?: (value: number) => string;
  /** 受控：十字线所在类目序号，null 为不显示 */
  activeIndex?: number | null;
  onActiveIndexChange?: (index: number | null) => void;
  /** 受控：隐藏的系列 */
  hiddenKeys?: string[];
  defaultHiddenKeys?: string[];
  onHiddenKeysChange?: (keys: string[]) => void;
  /** 交互音效，默认开启 */
  sound?: boolean;
}

const chartColor = (index: number) => `var(--chart-${(((index - 1) % 8) + 8) % 8 + 1})`;

function niceStep(range: number, count: number) {
  const raw = range / Math.max(1, count);
  const mag = Math.pow(10, Math.floor(Math.log10(raw || 1)));
  const norm = raw / mag;
  const nice = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
  return nice * mag;
}

/** 纵轴范围：全为非负时从 0 起，否则上下各留一档 */
function niceDomain(min: number, max: number, count = 4) {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return { lo: 0, hi: 100, step: 25 };
  const lo0 = min >= 0 ? 0 : min;
  const hi0 = max === lo0 ? lo0 + 1 : max;
  const step = niceStep(hi0 - lo0, count);
  return { lo: Math.floor(lo0 / step) * step, hi: Math.ceil(hi0 / step) * step, step };
}

function compact(v: number) {
  const abs = Math.abs(v);
  if (abs >= 1e8) return `${+(v / 1e8).toFixed(1)}亿`;
  if (abs >= 1e4) return `${+(v / 1e4).toFixed(1)}万`;
  if (abs >= 1e3) return `${+(v / 1e3).toFixed(1)}k`;
  return `${+v.toFixed(2)}`;
}

type Pt = { x: number; y: number };

/** 单调三次插值：不会在相邻两点之间冲出数据范围 */
function monotonePath(pts: Pt[]) {
  const n = pts.length;
  if (n < 3) return pts.map((p, i) => `${i ? "L" : "M"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const dx: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx.push(pts[i + 1].x - pts[i].x);
    m.push((pts[i + 1].y - pts[i].y) / (dx[i] || 1));
  }
  const t: number[] = [m[0]];
  for (let i = 1; i < n - 1; i++) t.push(m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2);
  t.push(m[n - 2]);
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      t[i] = 0;
      t[i + 1] = 0;
      continue;
    }
    const a = t[i] / m[i];
    const b = t[i + 1] / m[i];
    const s = a * a + b * b;
    if (s > 9) {
      const k = 3 / Math.sqrt(s);
      t[i] = k * a * m[i];
      t[i + 1] = k * b * m[i];
    }
  }
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += ` C ${(pts[i].x + h).toFixed(1)} ${(pts[i].y + t[i] * h).toFixed(1)}, ${(pts[i + 1].x - h).toFixed(1)} ${(
      pts[i + 1].y -
      t[i + 1] * h
    ).toFixed(1)}, ${pts[i + 1].x.toFixed(1)} ${pts[i + 1].y.toFixed(1)}`;
  }
  return d;
}

function segmentPath(pts: Pt[], curve: LineChartCurve) {
  if (pts.length === 0) return "";
  if (curve === "smooth") return monotonePath(pts);
  if (curve === "step") {
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const midX = (pts[i - 1].x + pts[i].x) / 2;
      d += ` H ${midX.toFixed(1)} V ${pts[i].y.toFixed(1)} H ${pts[i].x.toFixed(1)}`;
    }
    return d;
  }
  return pts.map((p, i) => `${i ? "L" : "M"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
}

/** 按空值切成几段 */
function splitSegments(values: (number | null)[], xs: number[], toY: (v: number) => number) {
  const segs: Pt[][] = [];
  let cur: Pt[] = [];
  values.slice(0, xs.length).forEach((v, i) => {
    if (v === null || v === undefined || !Number.isFinite(v)) {
      if (cur.length) segs.push(cur);
      cur = [];
    } else cur.push({ x: xs[i], y: toY(v) });
  });
  if (cur.length) segs.push(cur);
  return segs;
}

function useControllable<T>(value: T | undefined, initial: T, onChange?: (v: T) => void) {
  const [inner, setInner] = React.useState<T>(initial);
  const current = value !== undefined ? value : inner;
  const set = React.useCallback(
    (next: T) => {
      if (value === undefined) setInner(next);
      onChange?.(next);
    },
    [value, onChange]
  );
  return [current, set] as const;
}

/**
 * 折线图：多条线对比、空值断线、三种走线，悬停或方向键读数，数据换批时形变过去。
 */
export function LineChart({
  categories,
  series,
  title,
  subtitle,
  curve = "smooth",
  area = false,
  height = 240,
  showGrid = true,
  showLegend = true,
  loading = false,
  valueFormatter = (v) => v.toLocaleString("zh-CN"),
  activeIndex: activeProp,
  onActiveIndexChange,
  hiddenKeys: hiddenProp,
  defaultHiddenKeys = [],
  onHiddenKeysChange,
  sound = true,
  variant,
  className,
  ...props
}: LineChartProps) {
  const uid = React.useId().replace(/:/g, "");
  const reduce = useReducedMotionConfig() ?? false;
  const wrapRef = React.useRef<HTMLDivElement | null>(null);
  const plotRef = React.useRef<HTMLDivElement | null>(null);
  const inView = useInView(wrapRef, { once: true, amount: 0.3 });
  const gate = useDragGate(plotRef, "x");
  const [width, setWidth] = React.useState(480);
  const [active, setActive] = useControllable<number | null>(activeProp, null, onActiveIndexChange);
  const [hidden, setHidden] = useControllable<string[]>(hiddenProp, defaultHiddenKeys, onHiddenKeysChange);
  const [focusKey, setFocusKey] = React.useState<string | null>(null);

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

  const visible = series.filter((s) => !hidden.includes(s.key));
  const padL = 44;
  const padR = 14;
  const padT = 12;
  const padB = 26;
  const plotW = Math.max(120, width - padL - padR);
  const plotH = Math.max(80, height - padT - padB);
  const n = categories.length;

  const { lo, hi, step } = React.useMemo(() => {
    let min = Infinity;
    let max = -Infinity;
    for (const s of visible) {
      for (const v of s.values) {
        if (v === null || v === undefined || !Number.isFinite(v)) continue;
        min = Math.min(min, v);
        max = Math.max(max, v);
      }
    }
    return niceDomain(min, max);
  }, [visible]);

  const xs = React.useMemo(
    () => categories.map((_, i) => padL + (n <= 1 ? plotW / 2 : (i / (n - 1)) * plotW)),
    [categories, n, plotW]
  );
  const toY = React.useCallback((v: number) => padT + (1 - (v - lo) / (hi - lo || 1)) * plotH, [lo, hi, plotH]);
  const baseY = toY(Math.max(lo, Math.min(hi, 0)));

  const geometry = React.useMemo(
    () =>
      visible.map((s) => {
        const order = series.findIndex((x) => x.key === s.key);
        const color = chartColor(s.colorIndex ?? order + 1);
        const segs = splitSegments(s.values, xs, toY);
        const line = segs.map((seg) => segmentPath(seg, curve)).join(" ");
        const fill = segs
          .map((seg) => {
            if (seg.length < 2) return "";
            const last = seg[seg.length - 1];
            return `${segmentPath(seg, curve)} L ${last.x.toFixed(1)} ${baseY.toFixed(1)} L ${seg[0].x.toFixed(1)} ${baseY.toFixed(1)} Z`;
          })
          .join(" ");
        return { s, color, line, fill };
      }),
    [visible, series, xs, toY, curve, baseY]
  );

  const ticks = React.useMemo(() => {
    const out: number[] = [];
    for (let v = lo; v <= hi + step / 2; v += step) out.push(+v.toFixed(6));
    return out;
  }, [lo, hi, step]);

  const guide = useMotionValue(xs[xs.length - 1] ?? padL);
  const guideX = useSpring(guide, SPRING_PROGRESS);
  React.useEffect(() => {
    if (active === null || xs[active] === undefined) return;
    if (reduce) guideX.jump(xs[active]);
    guide.set(xs[active]);
  }, [active, xs, guide, guideX, reduce]);

  const choose = (i: number | null) => {
    if (i === active) return;
    setActive(i);
    if (i !== null && sound) playSound("tap", { pitch: 0.9 + (i / Math.max(1, n - 1)) * 0.3, volume: 0.18 });
  };

  const indexFromPointer = (clientX: number) => {
    const rect = plotRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || n === 0) return null;
    const rel = ((clientX - rect.left) / rect.width) * width;
    let best = 0;
    let dist = Infinity;
    xs.forEach((x, i) => {
      const d = Math.abs(x - rel);
      if (d < dist) {
        dist = d;
        best = i;
      }
    });
    return best;
  };

  const toggleSeries = (key: string) => {
    const isHidden = hidden.includes(key);
    if (!isHidden && series.length - hidden.length <= 1) return;
    setHidden(isHidden ? hidden.filter((k) => k !== key) : [...hidden, key]);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (n === 0) return;
    const cur = active ?? n - 1;
    let next: number | null = cur;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") next = Math.min(n - 1, active === null ? n - 1 : cur + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") next = Math.max(0, active === null ? n - 1 : cur - 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else if (e.key === "Escape") next = null;
    else return;
    e.preventDefault();
    choose(next);
  };

  // 读数浮层跟着最高的那个点
  const readout =
    active !== null
      ? geometry
          .map((g) => ({ g, v: g.s.values[active] }))
          .filter((r): r is { g: (typeof geometry)[number]; v: number } => r.v !== null && r.v !== undefined)
      : [];
  const topY = readout.length ? Math.min(...readout.map((r) => toY(r.v))) : padT;
  const activeX = active !== null ? xs[active] ?? padL : padL;
  const flip = activeX > width * 0.62;
  const narrow = width < 360;

  const valueText =
    active !== null
      ? `${categories[active]}：${readout.map((r) => `${r.g.s.label} ${valueFormatter(r.v)}`).join("，") || "无数据"}`
      : "未选中类目";

  const drawn = reduce || inView;
  const lineTransition = reduce ? { duration: 0 } : { ...EASE_OUT, duration: 0.6 };
  const morph = reduce ? { duration: 0 } : { ...EASE_OUT, duration: 0.45 };

  return (
    <div ref={wrapRef} className={cn(lineChartVariants({ variant }), className)} {...props}>
      {(title || subtitle || showLegend) && (
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
          <div>
            {title && <div className="text-xs font-semibold tracking-tight text-fg">{title}</div>}
            {subtitle && <div className="mt-0.5 text-[11px] text-fg-muted">{subtitle}</div>}
          </div>
          {showLegend && (
            <div className="flex flex-wrap items-center gap-1.5">
              {series.map((s, i) => {
                const off = hidden.includes(s.key);
                return (
                  <button
                    key={s.key}
                    type="button"
                    aria-pressed={!off}
                    onClick={() => toggleSeries(s.key)}
                    onPointerEnter={(e) => e.pointerType === "mouse" && !off && setFocusKey(s.key)}
                    onPointerLeave={() => setFocusKey(null)}
                    onFocus={() => !off && setFocusKey(s.key)}
                    onBlur={() => setFocusKey(null)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-pill border border-line px-2 py-0.5 text-[11px] transition-opacity touch-manipulation",
                      off ? "bg-well/50 text-fg-muted opacity-50" : "bg-surface-2 text-fg-secondary hover:text-fg"
                    )}
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: chartColor(s.colorIndex ?? i + 1) }} aria-hidden="true" />
                    {s.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div
        ref={plotRef}
        role="slider"
        tabIndex={0}
        aria-label={title ? `${title}折线图` : "折线图"}
        aria-busy={loading || undefined}
        aria-valuemin={0}
        aria-valuemax={Math.max(0, n - 1)}
        aria-valuenow={active ?? Math.max(0, n - 1)}
        aria-valuetext={loading ? "加载中" : valueText}
        onKeyDown={onKeyDown}
        onBlur={() => choose(null)}
        onPointerMove={(e) => {
          if (loading) return;
          if (e.pointerType !== "touch" || gate.move(e)) choose(indexFromPointer(e.clientX));
        }}
        onPointerDown={(e) => gate.down(e, () => !loading && choose(indexFromPointer(e.clientX)))}
        onPointerUp={(e) => {
          if (gate.up(e).tap && !loading) choose(indexFromPointer(e.clientX));
        }}
        onPointerCancel={() => gate.cancel()}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") choose(null);
        }}
        className="relative w-full cursor-crosshair touch-pan-y rounded-[10px] outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
      >
        <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="block overflow-visible" aria-hidden="true">
          <defs>
            {geometry.map((g) => (
              <linearGradient key={g.s.key} id={`lc-${uid}-${g.s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={g.color} stopOpacity="0.24" />
                <stop offset="100%" stopColor={g.color} stopOpacity="0" />
              </linearGradient>
            ))}
          </defs>

          {ticks.map((t) => (
            <g key={t}>
              {showGrid && (
                <line x1={padL} x2={width - padR} y1={toY(t)} y2={toY(t)} stroke="var(--line-subtle)" strokeDasharray={t === lo ? undefined : "2 3"} />
              )}
              <text x={padL - 6} y={toY(t) + 3} textAnchor="end" fill="var(--fg-muted)" className="font-mono-num text-[10px]">
                {compact(t)}
              </text>
            </g>
          ))}

          {loading ? (
            <motion.path
              d={`M ${padL} ${padT + plotH * 0.6} C ${padL + plotW * 0.3} ${padT + plotH * 0.2}, ${padL + plotW * 0.6} ${padT + plotH * 0.85}, ${padL + plotW} ${padT + plotH * 0.35}`}
              fill="none"
              stroke="var(--line-strong)"
              strokeWidth={2}
              strokeLinecap="round"
              animate={{ opacity: [0.35, 0.8, 0.35] }}
              transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
            />
          ) : (
            geometry.map((g) => {
              const dim = focusKey !== null && focusKey !== g.s.key;
              return (
                <g key={g.s.key} opacity={dim ? 0.2 : 1} style={{ transition: "opacity 160ms ease-out" }}>
                  {area && g.fill && (
                    <motion.path
                      initial={false}
                      animate={{ d: g.fill, opacity: drawn ? 1 : 0 }}
                      transition={{ d: morph, opacity: reduce ? FADE_REDUCED_IN : { ...EASE_OUT, delay: 0.3 } }}
                      fill={`url(#lc-${uid}-${g.s.key})`}
                    />
                  )}
                  <motion.path
                    initial={reduce ? false : { pathLength: 0 }}
                    animate={{ d: g.line, pathLength: drawn ? 1 : 0 }}
                    transition={{ d: morph, pathLength: lineTransition }}
                    fill="none"
                    stroke={g.color}
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              );
            })
          )}

          {!loading && active !== null && (
            <>
              <motion.line x1={guideX} x2={guideX} y1={padT} y2={padT + plotH} stroke="var(--line-strong)" strokeDasharray="2 2" />
              {readout.map((r) => (
                <circle key={r.g.s.key} cx={xs[active]} cy={toY(r.v)} r={4} fill="var(--bg-surface)" stroke={r.g.color} strokeWidth={2} />
              ))}
            </>
          )}

          {categories.map((c, i) => {
            const every = Math.ceil(n / Math.max(2, Math.floor(plotW / 54)));
            if (i % every !== 0 && i !== n - 1) return null;
            return (
              <text
                key={`${c}-${i}`}
                x={xs[i]}
                y={height - 6}
                textAnchor="middle"
                fill={active === i ? "var(--fg-primary)" : "var(--fg-muted)"}
                className="font-mono-num text-[10px]"
              >
                {c}
              </text>
            );
          })}
        </svg>

        {loading && (
          <div role="status" className="absolute inset-0 flex items-center justify-center text-[11px] text-fg-muted">
            正在加载数据
          </div>
        )}

        {!loading && active !== null && readout.length > 0 && (
          <div
            aria-hidden="true"
            style={
              narrow
                ? { left: "50%", top: -4, transform: "translateX(-50%)" }
                : {
                    left: flip ? undefined : activeX + 12,
                    right: flip ? width - activeX + 12 : undefined,
                    top: Math.max(0, Math.min(topY - 18, height - 80)),
                  }
            }
            className="pointer-events-none absolute z-10 min-w-[120px] rounded-[10px] border border-line-strong bg-surface/95 px-2.5 py-1.5 text-[11px] shadow-popover backdrop-blur-md transition-[top,left,right] duration-150"
          >
            <div className="mb-1 font-medium text-fg">{categories[active]}</div>
            {readout.map((r) => (
              <div key={r.g.s.key} className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 text-fg-secondary">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: r.g.color }} />
                  {r.g.s.label}
                </span>
                <span className="font-mono-num font-medium text-fg">{valueFormatter(r.v)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <table className="sr-only">
        <caption>{title ?? "折线图"}数据</caption>
        <thead>
          <tr>
            <th scope="col">类目</th>
            {series.map((s) => (
              <th key={s.key} scope="col">
                {s.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {categories.map((c, i) => (
            <tr key={`${c}-${i}`}>
              <th scope="row">{c}</th>
              {series.map((s) => (
                <td key={s.key}>{s.values[i] === null || s.values[i] === undefined ? "无数据" : valueFormatter(s.values[i] as number)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
