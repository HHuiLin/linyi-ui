"use client";

import * as React from "react";
import { motion, useInView, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";
import { EASE_OUT, PRESS_SCALE, SPRING_SNAPPY, staggerDelay } from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useHoverCapable, useTapGuard } from "@/lib/touch";

export interface HeatCalendarRecord {
  /** 日期，形如 2026-12-03 */
  date: string;
  count: number;
}

export interface HeatCalendarSelection {
  start: string;
  /** 只选了起点时为 null */
  end: string | null;
}

export interface HeatCalendarProps extends Omit<React.ComponentPropsWithRef<"div">, "children"> {
  /** 按天的记录，顺序不限，同一天多条会累加 */
  records: HeatCalendarRecord[];
  /** 最后一天；不填取记录里最晚的一天，服务端和客户端结果一致 */
  endDate?: string;
  /** 显示多少周 */
  weeks?: number;
  /** 取第几号图表色，1 到 8 */
  colorIndex?: number;
  /** 计数单位，用在读数和读屏里 */
  unit?: string;
  title?: string;
  /** 受控：选中的区间 */
  selection?: HeatCalendarSelection | null;
  defaultSelection?: HeatCalendarSelection | null;
  onSelectionChange?: (selection: HeatCalendarSelection | null) => void;
  /** 交互音效，默认开启 */
  sound?: boolean;
}

const DAY = 86_400_000;
const WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"];
const toKey = (t: number) => new Date(t).toISOString().slice(0, 10);
const parse = (s: string) => Date.parse(`${s}T00:00:00Z`);
const fmt = (s: string) => {
  const d = new Date(parse(s));
  return `${d.getUTCMonth() + 1} 月 ${d.getUTCDate()} 日 星期${WEEKDAYS[(d.getUTCDay() + 6) % 7]}`;
};

/**
 * 热力日历：周列 × 星期行的单色深浅格子，两次点击选区间给合计，图例可按强度筛选。
 */
export function HeatCalendar({
  records,
  endDate,
  weeks = 20,
  colorIndex = 2,
  unit = "次",
  title,
  selection: selectionProp,
  defaultSelection = null,
  onSelectionChange,
  sound = true,
  className,
  ...props
}: HeatCalendarProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const hoverCapable = useHoverCapable();
  const tapGuard = useTapGuard();
  const gridRef = React.useRef<HTMLDivElement | null>(null);
  const inView = useInView(gridRef, { once: true, amount: 0.2 });
  const [innerSel, setInnerSel] = React.useState<HeatCalendarSelection | null>(defaultSelection);
  const selection = selectionProp !== undefined ? selectionProp : innerSel;
  const [focus, setFocus] = React.useState<{ w: number; d: number } | null>(null);
  const [hover, setHover] = React.useState<{ w: number; d: number } | null>(null);
  const [levelFilter, setLevelFilter] = React.useState<number | null>(null);
  const [announce, setAnnounce] = React.useState("");
  const cellRefs = React.useRef(new Map<string, HTMLButtonElement>());

  const counts = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const r of records) map.set(r.date, (map.get(r.date) ?? 0) + Math.max(0, r.count));
    return map;
  }, [records]);

  const last = React.useMemo(() => {
    if (endDate) return endDate;
    let max = "";
    for (const k of counts.keys()) if (k > max) max = k;
    return max || "2026-01-01";
  }, [endDate, counts]);

  const grid = React.useMemo(() => {
    const endT = parse(last);
    const endDow = (new Date(endT).getUTCDay() + 6) % 7;
    const startT = endT - endDow * DAY - (weeks - 1) * 7 * DAY;
    return Array.from({ length: weeks }, (_, w) =>
      Array.from({ length: 7 }, (_, d) => {
        const t = startT + (w * 7 + d) * DAY;
        return t > endT ? null : toKey(t);
      })
    );
  }, [last, weeks]);

  const max = React.useMemo(() => {
    let m = 0;
    for (const col of grid) for (const k of col) if (k) m = Math.max(m, counts.get(k) ?? 0);
    return m;
  }, [grid, counts]);

  const levelOf = (c: number) => (c <= 0 || max <= 0 ? 0 : Math.min(4, Math.ceil((c / max) * 4)));
  const color = (lv: number) =>
    lv === 0 ? "var(--bg-well)" : `color-mix(in oklab, var(--chart-${colorIndex}) ${25 + lv * 18.75}%, var(--bg-well))`;

  const months = React.useMemo(() => {
    const out: { w: number; label: string }[] = [];
    let prev = -1;
    grid.forEach((col, w) => {
      const first = col.find(Boolean);
      if (!first) return;
      const m = new Date(parse(first)).getUTCMonth();
      if (m !== prev) {
        if (!out.length || w - out[out.length - 1].w >= 3) out.push({ w, label: `${m + 1} 月` });
        prev = m;
      }
    });
    return out;
  }, [grid]);

  const range = React.useMemo(() => {
    if (!selection) return null;
    const a = selection.start;
    const b = selection.end ?? selection.start;
    return a <= b ? [a, b] : [b, a];
  }, [selection]);

  const total = React.useMemo(() => {
    if (!range) return 0;
    let sum = 0;
    for (const [k, v] of counts) if (k >= range[0] && k <= range[1]) sum += v;
    return sum;
  }, [range, counts]);

  const commit = (next: HeatCalendarSelection | null) => {
    if (selectionProp === undefined) setInnerSel(next);
    onSelectionChange?.(next);
  };

  const pick = (key: string) => {
    if (!selection || selection.end) {
      commit({ start: key, end: null });
      setAnnounce(`起点 ${fmt(key)}，再选一天确定区间`);
      if (sound) playSound("tap", { pitch: 1.05, volume: 0.2 });
    } else {
      const [a, b] = selection.start <= key ? [selection.start, key] : [key, selection.start];
      let sum = 0;
      for (const [k, v] of counts) if (k >= a && k <= b) sum += v;
      commit({ start: selection.start, end: key });
      setAnnounce(`已选 ${fmt(a)} 至 ${fmt(b)}，合计 ${sum} ${unit}`);
      if (sound) playSound("success", { volume: 0.22 });
    }
  };

  const clear = () => {
    if (!selection) return;
    commit(null);
    setAnnounce("已清除选择");
  };

  const firstFocusable = React.useMemo(() => {
    for (let w = grid.length - 1; w >= 0; w--) for (let d = 6; d >= 0; d--) if (grid[w][d]) return { w, d };
    return { w: 0, d: 0 };
  }, [grid]);
  const current = focus && grid[focus.w]?.[focus.d] ? focus : firstFocusable;

  const moveFocus = (w: number, d: number) => {
    const cw = Math.max(0, Math.min(grid.length - 1, w));
    const cd = Math.max(0, Math.min(6, d));
    const key = grid[cw]?.[cd];
    if (!key) return;
    setFocus({ w: cw, d: cd });
    cellRefs.current.get(key)?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent, w: number, d: number) => {
    if (e.key === "ArrowRight") moveFocus(w + 1, d);
    else if (e.key === "ArrowLeft") moveFocus(w - 1, d);
    else if (e.key === "ArrowDown") moveFocus(w, d + 1);
    else if (e.key === "ArrowUp") moveFocus(w, d - 1);
    else if (e.key === "Home") moveFocus(0, d);
    else if (e.key === "End") {
      let lw = grid.length - 1;
      while (lw > 0 && !grid[lw][d]) lw--;
      moveFocus(lw, d);
    } else if (e.key === "Escape") clear();
    else return;
    e.preventDefault();
  };

  const play = reduce || inView;
  const hoverKey = hover ? grid[hover.w]?.[hover.d] : null;

  return (
    <div
      className={cn("inline-block max-w-full rounded-[16px] border border-line-strong bg-surface p-4 text-fg shadow-panel select-none", className)}
      {...props}
    >
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        {title && <div className="text-xs font-semibold tracking-tight text-fg">{title}</div>}
        <div className="min-h-[16px] text-[11px] text-fg-muted" aria-hidden="true">
          {range ? (
            <>
              {fmt(range[0]).replace(/ 星期./, "")}
              {selection?.end ? ` 至 ${fmt(range[1]).replace(/ 星期./, "")}` : " 起"} ·{" "}
              <span className="font-mono-num font-medium text-fg">{total}</span> {unit}
            </>
          ) : hoverKey ? (
            <>
              {fmt(hoverKey)} · <span className="font-mono-num font-medium text-fg">{counts.get(hoverKey) ?? 0}</span> {unit}
            </>
          ) : (
            "点一天作起点，再点一天看合计"
          )}
        </div>
      </div>

      <div className="max-w-full overflow-x-auto pb-1">
        <div className="inline-flex flex-col gap-1">
          <div className="relative ml-6 h-3.5" aria-hidden="true">
            {months.map((m) => (
              <span key={m.w} className="absolute text-[10px] text-fg-muted" style={{ left: m.w * 15 }}>
                {m.label}
              </span>
            ))}
          </div>
          <div
            ref={gridRef}
            role="grid"
            aria-label={title ? `${title}热力日历` : "热力日历"}
            className="flex flex-col gap-[3px]"
            {...tapGuard.handlers}
            onPointerLeave={() => setHover(null)}
          >
            {Array.from({ length: 7 }, (_, d) => (
              <div key={d} role="row" className="flex items-center gap-[3px]">
                <span role="rowheader" className="w-[21px] text-[10px] text-fg-muted">
                  {d % 2 === 0 ? WEEKDAYS[d] : <span className="sr-only">{WEEKDAYS[d]}</span>}
                </span>
                {grid.map((col, w) => {
                  const key = col[d];
                  if (!key) return <span key={w} role="gridcell" className="h-3 w-3" />;
                  const c = counts.get(key) ?? 0;
                  const lv = levelOf(c);
                  const inRange = range && key >= range[0] && key <= range[1];
                  const endpoint = selection && (key === selection.start || key === selection.end);
                  const isHover = hover?.w === w && hover?.d === d;
                  const isNear = hover && !isHover && Math.abs(hover.w - w) + Math.abs(hover.d - d) === 1;
                  const dimmed = levelFilter !== null && lv !== levelFilter;
                  const tab = current.w === w && current.d === d;
                  return (
                    <span key={w} role="gridcell" aria-selected={Boolean(endpoint)}>
                      <motion.button
                        ref={(el) => {
                          if (el) cellRefs.current.set(key, el);
                          else cellRefs.current.delete(key);
                        }}
                        type="button"
                        tabIndex={tab ? 0 : -1}
                        aria-label={`${fmt(key)}，${c} ${unit}`}
                        aria-pressed={Boolean(endpoint)}
                        initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
                        animate={{
                          opacity: play ? (dimmed ? 0.2 : 1) : 0,
                          scale: play ? (isHover && hoverCapable && !reduce ? 1.35 : isNear && hoverCapable && !reduce ? 1.1 : 1) : 0.6,
                          y: isHover && hoverCapable && !reduce ? -1.5 : 0,
                        }}
                        whileTap={reduce ? undefined : { scale: PRESS_SCALE * 0.9 }}
                        transition={
                          reduce
                            ? { duration: 0.12 }
                            : {
                                ...SPRING_SNAPPY,
                                opacity: EASE_OUT,
                                delay: hover || levelFilter !== null ? 0 : staggerDelay(w + d, grid.length + 6, 0.02, 0.6),
                              }
                        }
                        onPointerEnter={(e) => e.pointerType === "mouse" && setHover({ w, d })}
                        onFocus={() => setFocus({ w, d })}
                        onKeyDown={(e) => onKeyDown(e, w, d)}
                        onClick={() => pick(key)}
                        className={cn(
                          "block h-3 w-3 rounded-[3px] outline-none touch-manipulation focus-visible:ring-2 focus-visible:ring-accent",
                          inRange && "ring-1 ring-fg/70",
                          endpoint && "ring-2 ring-fg"
                        )}
                        style={{ backgroundColor: color(lv), position: "relative", zIndex: isHover ? 2 : undefined }}
                      />
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-end gap-1.5 text-[10px] text-fg-muted">
        <span>少</span>
        {[0, 1, 2, 3, 4].map((lv) => (
          <button
            key={lv}
            type="button"
            aria-pressed={levelFilter === lv}
            aria-label={`只看第 ${lv + 1} 档${lv === 0 ? "（无记录）" : ""}`}
            onClick={() => setLevelFilter(levelFilter === lv ? null : lv)}
            className={cn(
              "h-3 w-3 rounded-[3px] outline-none transition-transform touch-manipulation focus-visible:ring-2 focus-visible:ring-accent",
              levelFilter === lv && "scale-125 ring-1 ring-fg"
            )}
            style={{ backgroundColor: color(lv) }}
          />
        ))}
        <span>多</span>
      </div>

      <div role="status" aria-live="polite" className="sr-only">
        {announce}
      </div>
    </div>
  );
}
