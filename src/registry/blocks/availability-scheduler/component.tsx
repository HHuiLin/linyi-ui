"use client";

import * as React from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotionConfig } from "motion/react";
import { Check, ChevronDown, Copy, Plus, X } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  EASE_LEAVE,
  EASE_OUT,
  FADE_REDUCED_IN,
  FADE_REDUCED_OUT,
  PRESS_SCALE_SMALL,
  SPRING_SMOOTH,
  SPRING_SNAPPY,
  SPRING_SWITCH,
  panelRecipe,
  rollRecipe,
  swapTextRecipe,
} from "@/lib/motion";
import { useDragGate } from "@/lib/touch";

export type DayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export interface TimeRange {
  /** 开始时间，24 小时制，例如「09:00」 */
  start: string;
  /** 结束时间，24 小时制，最晚「24:00」 */
  end: string;
}

export interface DayAvailability {
  /** 这一天是否可约 */
  enabled: boolean;
  /** 这一天的时间段，按开始时间排好 */
  ranges: TimeRange[];
}

export type WeekAvailability = Record<DayKey, DayAvailability>;

export interface AvailabilitySchedulerProps {
  /** 一周的可约时段；不传时由组件自己管 */
  value?: WeekAvailability;
  /** 初始值；不传时为周一到周五 9 点到 17 点 */
  defaultValue?: WeekAvailability;
  /** 任何一天变化后调用；有重叠时段时先不调用，等改好再调用 */
  onChange?: (value: WeekAvailability) => void;
  /** 时间选项的间隔，分钟 */
  step?: number;
  /** 显示每天右侧的 24 小时时间轴，可以拖动画出时间段 */
  showTimeline?: boolean;
  className?: string;
}

export const DAYS: { key: DayKey; label: string }[] = [
  { key: "mon", label: "周一" },
  { key: "tue", label: "周二" },
  { key: "wed", label: "周三" },
  { key: "thu", label: "周四" },
  { key: "fri", label: "周五" },
  { key: "sat", label: "周六" },
  { key: "sun", label: "周日" },
];

const DAY_MINUTES = 24 * 60;

/** 周一到周五 9 点到 17 点，周末不可约 */
export function defaultWeek(): WeekAvailability {
  const week = {} as WeekAvailability;
  for (const { key } of DAYS) {
    const weekday = key !== "sat" && key !== "sun";
    week[key] = { enabled: weekday, ranges: weekday ? [{ start: "09:00", end: "17:00" }] : [] };
  }
  return week;
}

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
const toTime = (min: number) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
const sortRanges = (ranges: TimeRange[]) => [...ranges].sort((a, b) => toMin(a.start) - toMin(b.start));

function overlaps(ranges: TimeRange[]) {
  const bad = new Set<number>();
  for (let i = 0; i < ranges.length; i++) {
    for (let j = i + 1; j < ranges.length; j++) {
      if (toMin(ranges[i].start) < toMin(ranges[j].end) && toMin(ranges[j].start) < toMin(ranges[i].end)) {
        bad.add(i);
        bad.add(j);
      }
    }
  }
  return bad;
}

/** 把重叠或相接的时间段并成一段 */
function mergeRanges(ranges: TimeRange[]) {
  const sorted = sortRanges(ranges);
  const out: TimeRange[] = [];
  for (const r of sorted) {
    const last = out[out.length - 1];
    if (last && toMin(r.start) <= toMin(last.end)) {
      if (toMin(r.end) > toMin(last.end)) last.end = r.end;
    } else out.push({ ...r });
  }
  return out;
}

function weekHours(week: WeekAvailability) {
  let minutes = 0;
  for (const { key } of DAYS) {
    const day = week[key];
    if (!day.enabled) continue;
    for (const r of mergeRanges(day.ranges)) minutes += toMin(r.end) - toMin(r.start);
  }
  return Math.round((minutes / 60) * 10) / 10;
}

const isValid = (week: WeekAvailability) => DAYS.every(({ key }) => overlaps(week[key].ranges).size === 0);

/* ───────────────────────── 时间选择 ───────────────────────── */

interface TimeSelectProps {
  id: string;
  value: string;
  options: string[];
  label: string;
  open: boolean;
  invalid?: boolean;
  disabled?: boolean;
  onOpenChange: (open: boolean) => void;
  onChange: (value: string) => void;
}

function TimeSelect({ id, value, options, label, open, invalid, disabled, onOpenChange, onChange }: TimeSelectProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);
  const [active, setActive] = React.useState(() => Math.max(0, options.indexOf(value)));

  React.useEffect(() => {
    if (!open) return;
    const index = Math.max(0, options.indexOf(value));
    setActive(index);
    const raf = requestAnimationFrame(() => {
      listRef.current?.focus({ preventScroll: true });
      listRef.current?.querySelector<HTMLElement>(`[data-index="${index}"]`)?.scrollIntoView?.({ block: "center" });
    });
    return () => cancelAnimationFrame(raf);
  }, [open, options, value]);

  React.useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      const t = event.target as Node;
      if (!listRef.current?.contains(t) && !buttonRef.current?.contains(t)) onOpenChange(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, onOpenChange]);

  const pick = (index: number) => {
    onChange(options[index]);
    onOpenChange(false);
    buttonRef.current?.focus({ preventScroll: true });
  };

  const onListKey = (event: React.KeyboardEvent<HTMLUListElement>) => {
    let next = active;
    if (event.key === "ArrowDown") next = Math.min(options.length - 1, active + 1);
    else if (event.key === "ArrowUp") next = Math.max(0, active - 1);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = options.length - 1;
    else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      pick(active);
      return;
    } else if (event.key === "Escape" || event.key === "Tab") {
      if (event.key === "Escape") event.preventDefault();
      onOpenChange(false);
      buttonRef.current?.focus({ preventScroll: true });
      return;
    } else return;
    event.preventDefault();
    setActive(next);
    listRef.current?.querySelector<HTMLElement>(`[data-index="${next}"]`)?.scrollIntoView?.({ block: "nearest" });
  };

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-label={`${label}，${value}`}
        disabled={disabled}
        onClick={() => onOpenChange(!open)}
        className={cn(
          "flex h-8 w-[76px] items-center justify-between gap-1 rounded-lg border bg-surface px-2 font-mono text-[13px] tabular-nums text-fg outline-none transition-colors",
          "hover:border-line-strong focus-visible:ring-2 focus-visible:ring-accent/35 disabled:opacity-50",
          invalid ? "border-danger-border text-danger" : "border-line"
        )}
      >
        {value}
        <ChevronDown className="size-3.5 text-fg-muted" aria-hidden />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            ref={listRef}
            id={`${id}-list`}
            role="listbox"
            tabIndex={-1}
            aria-label={label}
            aria-activedescendant={`${id}-opt-${active}`}
            onKeyDown={onListKey}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0, transition: reduce ? FADE_REDUCED_IN : EASE_OUT }}
            exit={{ opacity: 0, scale: reduce ? 1 : 0.97, transition: reduce ? FADE_REDUCED_OUT : EASE_LEAVE }}
            className="absolute left-0 top-9 z-30 max-h-48 w-[92px] origin-top-left overflow-y-auto overscroll-contain rounded-xl border border-line bg-surface p-1 shadow-popover outline-none"
          >
            {options.map((option, index) => (
              <li
                key={option}
                id={`${id}-opt-${index}`}
                data-index={index}
                role="option"
                aria-selected={option === value}
                onMouseDown={(e) => e.preventDefault()}
                onPointerMove={() => setActive(index)}
                onClick={() => pick(index)}
                className={cn(
                  "flex cursor-pointer items-center justify-between rounded-lg px-2 py-1 font-mono text-[13px] tabular-nums",
                  index === active ? "bg-surface-hover text-fg" : "text-fg-secondary",
                  option === value && "font-semibold text-accent"
                )}
              >
                {option}
                {option === value && <Check className="size-3" aria-hidden />}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ───────────────────────── 开关 ───────────────────────── */

function DaySwitch({ checked, label, onChange }: { checked: boolean; label: string; onChange: (next: boolean) => void }) {
  const reduce = useReducedMotionConfig() ?? false;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent/35",
        checked ? "bg-accent" : "bg-well"
      )}
    >
      <motion.span
        aria-hidden
        className="size-4 rounded-full bg-surface shadow-sm"
        animate={{ x: checked ? 16 : 0 }}
        transition={reduce ? { duration: 0 } : { type: "spring", ...SPRING_SWITCH }}
      />
    </button>
  );
}

/* ───────────────────────── 时间轴 ───────────────────────── */

function Timeline({
  day,
  label,
  ranges,
  enabled,
  step,
  bad,
  onDraw,
}: {
  day: DayKey;
  label: string;
  ranges: TimeRange[];
  enabled: boolean;
  step: number;
  bad: Set<number>;
  onDraw: (range: TimeRange) => void;
}) {
  const reduce = useReducedMotionConfig() ?? false;
  const trackRef = React.useRef<HTMLDivElement>(null);
  const previewRef = React.useRef<HTMLDivElement>(null);
  const gate = useDragGate(trackRef, "x");
  const session = React.useRef<{ from: number; to: number } | null>(null);

  const minuteAt = (clientX: number) => {
    const rect = trackRef.current!.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / Math.max(1, rect.width)));
    return Math.round((ratio * DAY_MINUTES) / step) * step;
  };

  // 拖动时直接写预览块的样式，不每帧 setState
  const paint = () => {
    const s = session.current;
    const el = previewRef.current;
    if (!el) return;
    if (!s) {
      el.style.opacity = "0";
      return;
    }
    const a = Math.min(s.from, s.to);
    const b = Math.max(s.from, s.to);
    el.style.opacity = "1";
    el.style.left = `${(a / DAY_MINUTES) * 100}%`;
    el.style.width = `${((b - a) / DAY_MINUTES) * 100}%`;
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    gate.down(event, (origin) => {
      const m = minuteAt(origin.clientX);
      session.current = { from: m, to: m };
      trackRef.current?.setPointerCapture?.(origin.pointerId);
      paint();
    });
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!gate.move(event) || !session.current) return;
    session.current.to = minuteAt(event.clientX);
    paint();
  };
  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    gate.up(event);
    const s = session.current;
    session.current = null;
    paint();
    if (!s) return;
    let a = Math.min(s.from, s.to);
    let b = Math.max(s.from, s.to);
    if (b - a < step) {
      // 点一下：画出一小时
      a = Math.min(a, DAY_MINUTES - 60);
      b = a + 60;
    }
    onDraw({ start: toTime(a), end: toTime(b) });
  };

  return (
    <div
      ref={trackRef}
      aria-hidden
      data-day={day}
      title={`在${label}的时间轴上拖动，画出一段时间`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onLostPointerCapture={() => {
        if (session.current) {
          session.current = null;
          paint();
        }
      }}
      className="relative h-7 w-full cursor-crosshair touch-pan-y select-none overflow-hidden rounded-lg bg-well"
    >
      {[6, 12, 18].map((h) => (
        <span key={h} className="absolute inset-y-1 w-px bg-line" style={{ left: `${(h / 24) * 100}%` }} />
      ))}
      {enabled &&
        ranges.map((r, i) => {
          const a = toMin(r.start);
          const b = toMin(r.end);
          return (
            <motion.span
              key={i}
              className={cn("absolute inset-y-1 rounded-md", bad.has(i) ? "bg-danger/70" : "bg-accent/80")}
              initial={false}
              animate={{ left: `${(a / DAY_MINUTES) * 100}%`, width: `${(Math.max(0, b - a) / DAY_MINUTES) * 100}%` }}
              transition={reduce ? { duration: 0 } : SPRING_SNAPPY}
            />
          );
        })}
      <div ref={previewRef} className="pointer-events-none absolute inset-y-1 rounded-md border border-accent bg-accent-soft opacity-0" />
    </div>
  );
}

/* ───────────────────────── 复制菜单 ───────────────────────── */

function CopyMenu({
  from,
  fromLabel,
  open,
  onOpenChange,
  onApply,
}: {
  from: DayKey;
  fromLabel: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApply: (targets: DayKey[]) => void;
}) {
  const reduce = useReducedMotionConfig() ?? false;
  const [picked, setPicked] = React.useState<DayKey[]>([]);
  const id = React.useId();
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const others = DAYS.filter((d) => d.key !== from);
  const all = picked.length === others.length;

  React.useEffect(() => {
    if (!open) return;
    setPicked([]);
    const raf = requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>("input")?.focus());
    const onDown = (event: PointerEvent) => {
      const t = event.target as Node;
      if (!panelRef.current?.contains(t) && !buttonRef.current?.contains(t)) onOpenChange(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open, onOpenChange]);

  const toggle = (key: DayKey) => setPicked((list) => (list.includes(key) ? list.filter((k) => k !== key) : [...list, key]));

  return (
    <div className="relative">
      <motion.button
        ref={buttonRef}
        type="button"
        aria-label={`把${fromLabel}的时间复制到其他天`}
        aria-expanded={open}
        aria-controls={open ? `${id}-menu` : undefined}
        onClick={() => onOpenChange(!open)}
        whileTap={reduce ? undefined : { scale: PRESS_SCALE_SMALL }}
        className="flex size-8 items-center justify-center rounded-lg text-fg-muted outline-none transition-colors hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35"
      >
        <Copy className="size-4" aria-hidden />
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            id={`${id}-menu`}
            role="group"
            aria-label={`复制${fromLabel}的时间到`}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                onOpenChange(false);
                buttonRef.current?.focus();
              }
            }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0, transition: reduce ? FADE_REDUCED_IN : EASE_OUT }}
            exit={{ opacity: 0, scale: reduce ? 1 : 0.97, transition: reduce ? FADE_REDUCED_OUT : EASE_LEAVE }}
            className="absolute right-0 top-9 z-30 w-44 origin-top-right rounded-xl border border-line bg-surface p-2 shadow-popover"
          >
            <p className="px-1.5 pb-1 text-[11px] text-fg-muted">复制到</p>
            <label className="flex cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1 text-sm text-fg hover:bg-surface-hover">
              <input
                type="checkbox"
                checked={all}
                onChange={() => setPicked(all ? [] : others.map((d) => d.key))}
                className="size-4 accent-accent"
              />
              每天
            </label>
            <div className="my-1 h-px bg-line" />
            {others.map((d) => (
              <label key={d.key} className="flex cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1 text-sm text-fg hover:bg-surface-hover">
                <input
                  type="checkbox"
                  checked={picked.includes(d.key)}
                  onChange={() => toggle(d.key)}
                  className="size-4 accent-accent"
                />
                {d.label}
              </label>
            ))}
            <button
              type="button"
              disabled={!picked.length}
              onClick={() => {
                onApply(picked);
                onOpenChange(false);
                buttonRef.current?.focus();
              }}
              className="mt-2 h-8 w-full rounded-lg bg-accent text-sm font-medium text-accent-fg outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-accent/35 focus-visible:ring-offset-1 disabled:opacity-40"
            >
              应用
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ───────────────────────── 主体 ───────────────────────── */

/**
 * 每周可约时段：每天一个开关，一天可以有多段时间，时间只给合法值，可以复制到其他天；
 * 右侧时间轴上拖动直接画出一段，和已有时段重叠时自动合并。
 */
export function AvailabilityScheduler({
  value,
  defaultValue,
  onChange,
  step = 30,
  showTimeline = true,
  className,
}: AvailabilitySchedulerProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const [week, setWeek] = React.useState<WeekAvailability>(() => value ?? defaultValue ?? defaultWeek());
  const [openPicker, setOpenPicker] = React.useState<string | null>(null);
  const [announcement, setAnnouncement] = React.useState("");
  const id = React.useId();

  // 受控时跟着外部值走
  React.useEffect(() => {
    if (value) setWeek(value);
  }, [value]);

  const commit = (next: WeekAvailability) => {
    setWeek(next);
    if (isValid(next)) onChange?.(next);
  };

  const updateDay = (key: DayKey, patch: Partial<DayAvailability>) => commit({ ...week, [key]: { ...week[key], ...patch } });

  const startOptions = React.useMemo(() => {
    const out: string[] = [];
    for (let m = 0; m < DAY_MINUTES; m += step) out.push(toTime(m));
    return out;
  }, [step]);
  const endOptions = React.useMemo(() => {
    const out: string[] = [];
    for (let m = step; m <= DAY_MINUTES; m += step) out.push(toTime(m));
    return out;
  }, [step]);

  const setTime = (day: DayKey, index: number, edge: "start" | "end", time: string) => {
    const ranges = week[day].ranges.map((r) => ({ ...r }));
    const r = ranges[index];
    r[edge] = time;
    // 改了一端，另一端挪到相邻合法值
    if (toMin(r.start) >= toMin(r.end)) {
      if (edge === "start") r.end = toTime(Math.min(DAY_MINUTES, toMin(r.start) + step));
      else r.start = toTime(Math.max(0, toMin(r.end) - step));
    }
    updateDay(day, { ranges });
  };

  const addRange = (day: DayKey) => {
    const ranges = sortRanges(week[day].ranges);
    const last = ranges[ranges.length - 1];
    let start = last ? toMin(last.end) + 60 : 9 * 60;
    if (start + 60 > DAY_MINUTES) start = Math.max(0, DAY_MINUTES - 60);
    const end = Math.min(DAY_MINUTES, start + (last ? 60 : 8 * 60));
    updateDay(day, { enabled: true, ranges: [...ranges, { start: toTime(start), end: toTime(end) }] });
  };

  const removeRange = (day: DayKey, index: number) => {
    const ranges = week[day].ranges.filter((_, i) => i !== index);
    updateDay(day, { ranges, enabled: ranges.length ? week[day].enabled : false });
  };

  const drawRange = (day: DayKey, range: TimeRange) => {
    updateDay(day, { enabled: true, ranges: mergeRanges([...(week[day].enabled ? week[day].ranges : []), range]) });
    setAnnouncement(`${DAYS.find((d) => d.key === day)!.label}加了 ${range.start} 至 ${range.end}`);
  };

  const copyTo = (from: DayKey, targets: DayKey[]) => {
    const next = { ...week };
    for (const key of targets) next[key] = { enabled: week[from].enabled, ranges: week[from].ranges.map((r) => ({ ...r })) };
    commit(next);
    const names = DAYS.filter((d) => targets.includes(d.key)).map((d) => d.label);
    setAnnouncement(`已复制到${names.length === 6 ? "每天" : names.join("、")}`);
  };

  const hours = weekHours(week);
  const hoursText = String(hours);
  const roll = rollRecipe(reduce);
  const swap = swapTextRecipe(reduce);
  const enter = panelRecipe(reduce);

  return (
    <div data-slot="availability-scheduler" className={cn("w-full rounded-2xl border border-line bg-surface", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div>
          <p className="text-sm font-medium text-fg">每周可约时段</p>
          <p className="text-xs text-fg-muted">在时间轴上拖动，也能直接画出一段</p>
        </div>
        <p className="flex items-baseline gap-1 text-xs text-fg-muted">
          一周共
          <span className="relative inline-flex overflow-hidden font-mono text-base font-semibold tabular-nums text-fg" aria-hidden>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={hoursText} {...roll} className="inline-block">
                {hoursText}
              </motion.span>
            </AnimatePresence>
          </span>
          <span className="sr-only">{hoursText}</span>
          小时
        </p>
      </div>

      <LayoutGroup id={id}>
        <ul className="divide-y divide-line">
          {DAYS.map(({ key, label }) => {
            const day = week[key];
            const bad = overlaps(day.ranges);
            const rowOpen = Boolean(openPicker?.startsWith(`${key}-`) || openPicker === `copy-${key}`);
            return (
              <motion.li
                key={key}
                layout={reduce ? false : "position"}
                transition={SPRING_SMOOTH}
                className={cn(
                  "relative grid grid-cols-[1fr_auto] items-start gap-x-3 gap-y-2 px-4 py-3 sm:grid-cols-[4.5rem_15rem_4.25rem_1fr]",
                  rowOpen ? "z-30" : "z-0"
                )}
              >
                <div className="order-1 flex h-8 items-center gap-2">
                  <DaySwitch
                    checked={day.enabled}
                    label={`${label}可约`}
                    onChange={(next) => updateDay(key, { enabled: next, ranges: next && !day.ranges.length ? [{ start: "09:00", end: "17:00" }] : day.ranges })}
                  />
                  <span className={cn("text-sm", day.enabled ? "text-fg" : "text-fg-muted")}>{label}</span>
                </div>

                <motion.div layout={reduce ? false : "size"} transition={SPRING_SMOOTH} className="order-3 col-span-2 min-w-0 sm:order-2 sm:col-span-1">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {day.enabled ? (
                      <motion.ul key="ranges" {...swap} className="flex flex-col gap-2">
                        <AnimatePresence mode="popLayout" initial={false}>
                          {day.ranges.map((r, index) => {
                            const legalEndOptions = endOptions.filter((t) => toMin(t) > toMin(r.start));
                            const rangeOpen = openPicker === `${key}-${index}-s` || openPicker === `${key}-${index}-e`;
                            return (
                              <motion.li
                                key={index}
                                layout={reduce ? false : "position"}
                                initial={enter.initial}
                                animate={enter.animate}
                                exit={{ ...enter.exit, transition: reduce ? FADE_REDUCED_OUT : EASE_LEAVE }}
                                className={cn("relative flex items-center gap-1.5", rangeOpen ? "z-20" : "z-0")}
                              >
                                <TimeSelect
                                  id={`${id}-${key}-${index}-s`}
                                  label={`${label}第 ${index + 1} 段开始`}
                                  value={r.start}
                                  options={startOptions}
                                  invalid={bad.has(index)}
                                  open={openPicker === `${key}-${index}-s`}
                                  onOpenChange={(o) => setOpenPicker(o ? `${key}-${index}-s` : null)}
                                  onChange={(t) => setTime(key, index, "start", t)}
                                />
                                <span aria-hidden className="text-xs text-fg-muted">至</span>
                                <TimeSelect
                                  id={`${id}-${key}-${index}-e`}
                                  label={`${label}第 ${index + 1} 段结束`}
                                  value={r.end}
                                  options={legalEndOptions}
                                  invalid={bad.has(index)}
                                  open={openPicker === `${key}-${index}-e`}
                                  onOpenChange={(o) => setOpenPicker(o ? `${key}-${index}-e` : null)}
                                  onChange={(t) => setTime(key, index, "end", t)}
                                />
                                <button
                                  type="button"
                                  aria-label={`删除${label} ${r.start} 至 ${r.end}`}
                                  onClick={() => removeRange(key, index)}
                                  className="flex size-8 shrink-0 items-center justify-center rounded-lg text-fg-muted outline-none transition-colors hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35"
                                >
                                  <X className="size-4" aria-hidden />
                                </button>
                              </motion.li>
                            );
                          })}
                        </AnimatePresence>
                        {bad.size > 0 && (
                          <li role="alert" className="text-xs text-danger">
                            有时间段重叠，改好之前不会保存
                          </li>
                        )}
                      </motion.ul>
                    ) : (
                      <motion.p key="off" {...swap} className="flex h-8 items-center text-sm text-fg-muted">
                        不可约
                      </motion.p>
                    )}
                  </AnimatePresence>
                </motion.div>

                <div className="order-2 flex w-[4.25rem] items-center justify-end gap-0.5 sm:order-3">
                  <motion.button
                    type="button"
                    aria-label={`给${label}添加时间段`}
                    onClick={() => addRange(key)}
                    whileTap={reduce ? undefined : { scale: PRESS_SCALE_SMALL }}
                    className="flex size-8 items-center justify-center rounded-lg text-fg-muted outline-none transition-colors hover:bg-surface-hover hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35"
                  >
                    <Plus className="size-4" aria-hidden />
                  </motion.button>
                  <CopyMenu
                    from={key}
                    fromLabel={label}
                    open={openPicker === `copy-${key}`}
                    onOpenChange={(o) => setOpenPicker(o ? `copy-${key}` : null)}
                    onApply={(targets) => copyTo(key, targets)}
                  />
                </div>

                {showTimeline && (
                  <div className="order-4 col-span-2 flex items-center sm:col-span-1 sm:h-8">
                    <Timeline
                      day={key}
                      label={label}
                      ranges={day.ranges}
                      enabled={day.enabled}
                      step={step}
                      bad={bad}
                      onDraw={(range) => drawRange(key, range)}
                    />
                  </div>
                )}
              </motion.li>
            );
          })}
        </ul>
      </LayoutGroup>

      {showTimeline && (
        <div aria-hidden className="hidden px-4 pb-3 pt-1 font-mono text-[10px] text-fg-muted sm:grid sm:grid-cols-[4.5rem_15rem_4.25rem_1fr] sm:gap-x-3">
          <span className="col-start-4 flex justify-between">
            <span>0</span>
            <span>6</span>
            <span>12</span>
            <span>18</span>
            <span>24</span>
          </span>
        </div>
      )}

      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  );
}

