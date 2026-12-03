"use client";

import * as React from "react";
import { motion, useAnimationControls, useInView, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";
import { EASE_OUT, SPRING_SNAPPY, staggerDelay } from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useHoverCapable, useTapGuard } from "@/lib/touch";

export interface ReturnsYear {
  /** 年份或行标签 */
  year: string | number;
  /** 十二个月的收益率，单位是百分比；null 为没有数据 */
  months: (number | null)[];
}

/** 区间端点：第几行、第几个月（0 起） */
export interface ReturnsCell {
  row: number;
  month: number;
}

export interface ReturnsSelection {
  start: ReturnsCell;
  end: ReturnsCell | null;
}

export type TrendColors = "red-up" | "green-up";

export interface ReturnsCalendarProps extends Omit<React.ComponentPropsWithRef<"div">, "children"> {
  data: ReturnsYear[];
  title?: string;
  /** 涨跌配色：默认红涨绿跌 */
  trend?: TrendColors;
  /** 受控：选中的区间 */
  selection?: ReturnsSelection | null;
  defaultSelection?: ReturnsSelection | null;
  onSelectionChange?: (selection: ReturnsSelection | null) => void;
  /** 交互音效，默认开启 */
  sound?: boolean;
}

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

export const compound = (rs: (number | null)[]) =>
  (rs.reduce<number>((acc, r) => acc * (1 + (r ?? 0) / 100), 1) - 1) * 100;

const signed = (v: number) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(1)}%`;
const spoken = (v: number) => (v > 0 ? `上涨 ${v.toFixed(1)}%` : v < 0 ? `下跌 ${Math.abs(v).toFixed(1)}%` : "持平");

/**
 * 月度收益日历：年份行 × 月份列，最后一列是全年复利；两次点击按复利求区间收益，点年份选整年。
 */
export function ReturnsCalendar({
  data,
  title,
  trend = "red-up",
  selection: selectionProp,
  defaultSelection = null,
  onSelectionChange,
  sound = true,
  className,
  ...props
}: ReturnsCalendarProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const hoverCapable = useHoverCapable();
  const tapGuard = useTapGuard();
  const tableRef = React.useRef<HTMLDivElement | null>(null);
  const inView = useInView(tableRef, { once: true, amount: 0.2 });
  const [innerSel, setInnerSel] = React.useState<ReturnsSelection | null>(defaultSelection);
  const selection = selectionProp !== undefined ? selectionProp : innerSel;
  const [focus, setFocus] = React.useState<ReturnsCell>({ row: Math.max(0, data.length - 1), month: 0 });
  const [hover, setHover] = React.useState<ReturnsCell | null>(null);
  const [replay, setReplay] = React.useState<number[]>(() => data.map(() => 0));
  const [announce, setAnnounce] = React.useState("");
  const cellRefs = React.useRef(new Map<string, HTMLButtonElement>());
  const controls = useAnimationControls();

  const up = trend === "red-up" ? "var(--chart-1)" : "var(--chart-2)";
  const down = trend === "red-up" ? "var(--chart-2)" : "var(--chart-1)";
  const maxAbs = React.useMemo(() => {
    let m = 0;
    for (const y of data) for (const r of y.months) if (r !== null && r !== undefined) m = Math.max(m, Math.abs(r));
    return m || 1;
  }, [data]);

  const tone = (v: number | null, scale = maxAbs) => {
    if (v === null || Math.abs(v) < 0.05) return { bg: "var(--bg-well)", fg: "var(--fg-muted)" };
    const lv = Math.min(5, Math.ceil((Math.abs(v) / scale) * 5));
    const pct = 14 + lv * 15;
    return {
      bg: `color-mix(in oklab, ${v > 0 ? up : down} ${pct}%, var(--bg-well))`,
      fg: lv >= 4 ? "var(--fg-inverse)" : "var(--fg-primary)",
    };
  };

  const idx = (c: ReturnsCell) => c.row * 12 + c.month;
  const range = React.useMemo(() => {
    if (!selection) return null;
    const a = idx(selection.start);
    const b = idx(selection.end ?? selection.start);
    return a <= b ? [a, b] : [b, a];
  }, [selection]);

  const rangeReturn = React.useMemo(() => {
    if (!range) return 0;
    const rs: (number | null)[] = [];
    for (let i = range[0]; i <= range[1]; i++) rs.push(data[Math.floor(i / 12)]?.months[i % 12] ?? null);
    return compound(rs);
  }, [range, data]);

  const label = (c: ReturnsCell) => `${data[c.row]?.year} 年 ${c.month + 1} 月`;

  const commit = (next: ReturnsSelection | null, message: string) => {
    if (selectionProp === undefined) setInnerSel(next);
    onSelectionChange?.(next);
    setAnnounce(message);
  };

  const pick = (cell: ReturnsCell) => {
    if (!selection || selection.end) {
      commit({ start: cell, end: null }, `起点 ${label(cell)}，再选一个月按复利求区间收益`);
      if (sound) playSound("tap", { pitch: 1.05, volume: 0.2 });
      return;
    }
    const [a, b] = idx(selection.start) <= idx(cell) ? [selection.start, cell] : [cell, selection.start];
    const rs: (number | null)[] = [];
    for (let i = idx(a); i <= idx(b); i++) rs.push(data[Math.floor(i / 12)]?.months[i % 12] ?? null);
    commit({ start: selection.start, end: cell }, `${label(a)} 至 ${label(b)}，复利${spoken(compound(rs))}`);
    if (sound) playSound("success", { volume: 0.22 });
  };

  const pickYear = (row: number) => {
    commit({ start: { row, month: 0 }, end: { row, month: 11 } }, `${data[row].year} 年全年，复利${spoken(compound(data[row].months))}`);
    setReplay((r) => r.map((v, i) => (i === row ? v + 1 : v)));
    if (sound) playSound("success", { volume: 0.22 });
  };

  const moveFocus = (row: number, month: number) => {
    const r = Math.max(0, Math.min(data.length - 1, row));
    const m = Math.max(0, Math.min(11, month));
    setFocus({ row: r, month: m });
    cellRefs.current.get(`${r}-${m}`)?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent, c: ReturnsCell) => {
    if (e.key === "ArrowRight") moveFocus(c.row, c.month + 1);
    else if (e.key === "ArrowLeft") moveFocus(c.row, c.month - 1);
    else if (e.key === "ArrowDown") moveFocus(c.row + 1, c.month);
    else if (e.key === "ArrowUp") moveFocus(c.row - 1, c.month);
    else if (e.key === "Home") moveFocus(c.row, 0);
    else if (e.key === "End") moveFocus(c.row, 11);
    else if (e.key === "Escape") {
      if (selection) commit(null, "已清除选择");
    } else return;
    e.preventDefault();
  };

  React.useEffect(() => {
    if (reduce || inView) controls.start("in");
  }, [inView, reduce, controls]);

  const hoverCell = hover ? { v: data[hover.row]?.months[hover.month] ?? null, l: label(hover) } : null;
  const rows = data.length;

  return (
    <div
      className={cn("w-full rounded-[16px] border border-line-strong bg-surface p-4 text-fg shadow-panel select-none", className)}
      {...props}
    >
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        {title && <div className="text-xs font-semibold tracking-tight text-fg">{title}</div>}
        <div className="min-h-[16px] text-[11px] text-fg-muted" aria-hidden="true">
          {range && selection ? (
            <>
              {label(selection.end && idx(selection.end) < idx(selection.start) ? selection.end : selection.start)}
              {selection.end ? ` 至 ${label(idx(selection.end) < idx(selection.start) ? selection.start : selection.end)}` : " 起"} · 复利{" "}
              <span className="font-mono-num font-medium" style={{ color: rangeReturn >= 0 ? up : down }}>
                {signed(rangeReturn)}
              </span>
            </>
          ) : hoverCell ? (
            <>
              {hoverCell.l} ·{" "}
              <span className="font-mono-num font-medium text-fg">{hoverCell.v === null ? "无数据" : signed(hoverCell.v)}</span>
            </>
          ) : (
            "先点一个月，再点另一个月，按复利算区间收益"
          )}
        </div>
      </div>

      <div ref={tableRef} role="grid" aria-label={title ? `${title}月度收益` : "月度收益日历"} className="@container w-full" {...tapGuard.handlers} onPointerLeave={() => setHover(null)}>
        <div role="row" className="grid grid-cols-[2.6rem_repeat(12,minmax(0,1fr))_3.2rem] gap-[3px] pb-1 text-center text-[10px] text-fg-muted">
          <span role="columnheader" className="text-left">
            年份
          </span>
          {MONTHS.map((m) => (
            <span key={m} role="columnheader">
              <span className="@max-[34rem]:hidden">{m} 月</span>
              <span className="@min-[34rem]:hidden">{m}</span>
            </span>
          ))}
          <span role="columnheader">全年</span>
        </div>
        {data.map((y, row) => {
          const yearTotal = compound(y.months);
          const totalTone = tone(yearTotal, Math.max(maxAbs * 3, Math.abs(yearTotal)));
          const rk = replay[row] ?? 0;
          return (
                <div key={`${y.year}`} role="row" className="grid grid-cols-[2.6rem_repeat(12,minmax(0,1fr))_3.2rem] gap-[3px] pb-[3px]">
                  <span role="rowheader" className="flex items-center">
                    <button
                      type="button"
                      onClick={() => pickYear(row)}
                      aria-label={`选中 ${y.year} 年全年`}
                      className="rounded-[6px] px-1 py-0.5 font-mono-num text-[11px] text-fg-secondary outline-none hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent touch-manipulation"
                    >
                      {y.year}
                    </button>
                  </span>
                  {y.months.slice(0, 12).map((v, month) => {
                    const cell = { row, month };
                    const i = idx(cell);
                    const t = tone(v ?? null);
                    const inRange = range && i >= range[0] && i <= range[1];
                    const endpoint =
                      selection && ((selection.start.row === row && selection.start.month === month) || (selection.end?.row === row && selection.end?.month === month));
                    const isHover = hover?.row === row && hover?.month === month;
                    const lift = isHover && hoverCapable && !reduce;
                    return (
                      <span key={`${month}-${rk}`} role="gridcell" aria-selected={Boolean(endpoint)}>
                        <motion.button
                          ref={(el) => {
                            if (el) cellRefs.current.set(`${row}-${month}`, el);
                            else cellRefs.current.delete(`${row}-${month}`);
                          }}
                          type="button"
                          tabIndex={focus.row === row && focus.month === month ? 0 : -1}
                          aria-label={`${label(cell)}，${v === null || v === undefined ? "无数据" : spoken(v)}`}
                          aria-pressed={Boolean(endpoint)}
                          variants={{
                            out: reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6 },
                            in: { opacity: 1, scale: 1 },
                          }}
                          initial="out"
                          animate={rk > 0 ? "in" : controls}
                          whileHover={lift ? { y: -2, scale: 1.08 } : undefined}
                          transition={
                            reduce
                              ? { duration: 0.12 }
                              : { ...SPRING_SNAPPY, opacity: EASE_OUT, delay: staggerDelay(month + (rk > 0 ? 0 : row), 12 + rows, 0.025, 0.5) }
                          }
                          onPointerEnter={(e) => e.pointerType === "mouse" && setHover(cell)}
                          onFocus={() => setFocus(cell)}
                          onKeyDown={(e) => onKeyDown(e, cell)}
                          onClick={() => pick(cell)}
                          className={cn(
                            "flex h-7 w-full items-center justify-center rounded-[5px] font-mono-num text-[10px] outline-none touch-manipulation focus-visible:ring-2 focus-visible:ring-accent",
                            inRange && "ring-1 ring-fg/60",
                            endpoint && "ring-2 ring-fg"
                          )}
                          style={{ backgroundColor: t.bg, color: t.fg, position: "relative", zIndex: isHover ? 2 : undefined }}
                        >
                          <span className="@max-[26rem]:hidden">{v === null || v === undefined ? "—" : v.toFixed(1)}</span>
                        </motion.button>
                      </span>
                    );
                  })}
                  <span role="gridcell">
                    <span
                      className="flex h-7 items-center justify-center rounded-[5px] font-mono-num text-[10px] font-semibold"
                      style={{ backgroundColor: totalTone.bg, color: totalTone.fg }}
                      aria-label={`${y.year} 年全年复利，${spoken(yearTotal)}`}
                    >
                      {signed(yearTotal)}
                    </span>
                  </span>
                </div>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-end gap-2 text-[10px] text-fg-muted" aria-hidden="true">
        <span>跌</span>
        {[-4, -2, 0, 2, 4].map((v) => (
          <span key={v} className="h-2.5 w-4 rounded-[3px]" style={{ backgroundColor: tone(v, 4).bg }} />
        ))}
        <span>涨</span>
      </div>

      <div role="status" aria-live="polite" className="sr-only">
        {announce}
      </div>
    </div>
  );
}
