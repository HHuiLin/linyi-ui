"use client";

import * as React from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotionConfig,
} from "motion/react";
import { cn } from "@/lib/cn";
import {
  EASE_EXIT,
  EASE_OUT,
  FADE_REDUCED_IN,
  PRESS_SCALE,
  SPRING_SMOOTH,
  SPRING_SNAPPY,
  staggerDelay,
} from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useTapGuard } from "@/lib/touch";

export interface PollVoteOption {
  /** 选项唯一标识 */
  id: string;
  /** 选项展示文案 */
  label: string;
  /** 外部已有基础票数 */
  votes: number;
}

function AnimatedInteger({
  value,
  delay = 0,
  reduce,
  suffix = "",
}: {
  value: number;
  delay?: number;
  reduce: boolean;
  suffix?: string;
}) {
  const mv = useMotionValue(value);
  const [display, setDisplay] = React.useState(Math.round(value));

  React.useEffect(() => {
    const unsubscribe = mv.on("change", (latest) => {
      setDisplay(Math.round(latest));
    });
    return unsubscribe;
  }, [mv]);

  React.useEffect(() => {
    if (reduce) {
      mv.set(value);
      setDisplay(Math.round(value));
      return;
    }
    const controls = animate(mv, value, {
      ...EASE_OUT,
      duration: 0.7,
      delay,
    });
    return () => controls.stop();
  }, [delay, mv, reduce, value]);

  return (
    <span className="font-mono-num tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

export interface PollVoteProps {
  /** 投票问题标题，同时作为 fieldset 读屏名称 */
  question: string;
  /** 投票选项列表 */
  options: PollVoteOption[];
  /** 受控当前已选选项 ID（null 表示未投票） */
  value?: string | null;
  /** 非受控初始已选选项 ID。默认 null */
  defaultValue?: string | null;
  /** 投票变更回调 */
  onValueChange?: (id: string | null) => void;
  /** 已投票后是否允许改投其他选项。默认 true */
  allowChange?: boolean;
  /** 再次点击已选选项是否允许撤销投票。默认 false */
  allowClear?: boolean;
  /** 是否显示顶部问题文案。默认 true */
  showQuestion?: boolean;
  /** 开启交互音效。默认 true */
  sound?: boolean;
  /** 附加样式类 */
  className?: string;
}

/**
 * 快捷投票：点击即完成投票，选中行比例条领跑波浪展开，占比与总票数连续计数，支持改投与清空重投。
 */
export function PollVote({
  question,
  options,
  value,
  defaultValue = null,
  onValueChange,
  allowChange = true,
  allowClear = false,
  showQuestion = true,
  sound = true,
  className,
}: PollVoteProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const tapGuard = useTapGuard();

  const [innerSelected, setInnerSelected] = React.useState<string | null>(defaultValue);
  const selectedId = value !== undefined ? value : innerSelected;

  const [transitionMode, setTransitionMode] = React.useState<"wave" | "sync" | "clear">(
    defaultValue ? "sync" : "clear"
  );
  const [announcement, setAnnouncement] = React.useState("");
  const prevSelectedRef = React.useRef<string | null>(selectedId);
  const optionRefs = React.useRef<(HTMLButtonElement | null)[]>([]);

  React.useEffect(() => {
    const prev = prevSelectedRef.current;
    prevSelectedRef.current = selectedId;
    if (prev === selectedId) return;
    if (selectedId === null) {
      setTransitionMode("clear");
    } else if (prev === null) {
      setTransitionMode("wave");
    } else {
      setTransitionMode("sync");
    }
  }, [selectedId]);

  const hasVoted = selectedId !== null;

  const stats = React.useMemo(() => {
    const counts = options.map((opt) => Math.max(0, opt.votes) + (selectedId === opt.id ? 1 : 0));
    const total = counts.reduce((sum, n) => sum + n, 0);
    const ratios = counts.map((n) => (total > 0 ? n / total : 0));
    const percentages = ratios.map((r) => Math.round(r * 100));
    return { counts, total, ratios, percentages };
  }, [options, selectedId]);

  const handleSelect = (option: PollVoteOption) => {
    const isSame = selectedId === option.id;
    if (isSame) {
      if (!allowClear) return;
      if (value === undefined) setInnerSelected(null);
      onValueChange?.(null);
      setAnnouncement("已撤销投票");
      if (sound) playSound("toggle", { on: false });
      return;
    }

    if (hasVoted && !allowChange) return;

    if (value === undefined) setInnerSelected(option.id);
    onValueChange?.(option.id);
    setAnnouncement(`已投给 ${option.label}`);
    if (sound) playSound("toggle", { on: true });
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    const count = options.length;
    if (count === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      optionRefs.current[(index + 1) % count]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      optionRefs.current[(index - 1 + count) % count]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      optionRefs.current[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      optionRefs.current[count - 1]?.focus();
    }
  };

  // 计算首次投票波浪顺序：选中行 0 延迟领跑，其余行依次递进
  const nonSelectedOrder = React.useMemo(() => {
    const map = new Map<string, number>();
    let order = 1;
    for (const opt of options) {
      if (opt.id === selectedId) {
        map.set(opt.id, 0);
      } else {
        map.set(opt.id, order++);
      }
    }
    return map;
  }, [options, selectedId]);

  return (
    <fieldset
      data-slot="poll-vote"
      data-state={hasVoted ? "voted" : "idle"}
      className={cn(
        "w-full max-w-[340px] rounded-panel border border-line bg-surface p-4 text-left",
        className
      )}
      {...tapGuard.handlers}
    >
      <legend className="sr-only">{question}</legend>
      {showQuestion ? (
        <div aria-hidden="true" className="mb-3 text-sm font-medium text-fg">
          {question}
        </div>
      ) : null}

      <div className="flex flex-col gap-2">
        {options.map((option, index) => {
          const isSelected = selectedId === option.id;
          const pct = stats.percentages[index] ?? 0;
          const ratio = hasVoted ? (stats.ratios[index] ?? 0) : 0;
          const isLocked = hasVoted && !allowChange && !isSelected;

          const waveRank = nonSelectedOrder.get(option.id) ?? index;
          const rowDelay =
            reduce || transitionMode !== "wave"
              ? 0
              : staggerDelay(waveRank, options.length, 0.06, 0.36);

          return (
            <motion.button
              key={option.id}
              ref={(node) => {
                optionRefs.current[index] = node;
              }}
              type="button"
              disabled={isLocked}
              aria-pressed={isSelected}
              aria-label={hasVoted ? `${option.label}，占 ${pct}%` : option.label}
              whileTap={reduce || isLocked ? undefined : { scale: PRESS_SCALE }}
              transition={SPRING_SNAPPY}
              onClick={() => handleSelect(option)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                "relative flex h-10 w-full touch-manipulation select-none items-center gap-2.5 overflow-hidden rounded-control border px-3 text-left text-xs outline-none transition-[border-color,background-color] duration-150",
                "focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 focus-visible:ring-offset-surface",
                "disabled:cursor-default disabled:opacity-80",
                isSelected
                  ? "border-accent-border bg-surface text-fg"
                  : "border-line bg-surface text-fg hover:border-line-strong hover:bg-surface-hover"
              )}
            >
              {/* 底层比例条：只用 scaleX 左对齐展开，不触发布局 */}
              <motion.span
                aria-hidden="true"
                initial={false}
                animate={{ scaleX: ratio }}
                transition={
                  reduce
                    ? { duration: 0.01 }
                    : transitionMode === "clear"
                      ? { ...EASE_EXIT, duration: 0.22 }
                      : { ...SPRING_SMOOTH, delay: rowDelay }
                }
                className={cn(
                  "pointer-events-none absolute inset-0 origin-left",
                  isSelected ? "bg-accent-soft" : "bg-well"
                )}
              />

              {/* 左侧单选圆环与对勾 */}
              <span
                aria-hidden="true"
                className="relative z-10 inline-flex size-4 shrink-0 items-center justify-center"
              >
                <span
                  className={cn(
                    "absolute inset-0 rounded-full border transition-colors duration-150",
                    isSelected ? "border-accent" : "border-line-strong"
                  )}
                />
                <motion.span
                  initial={false}
                  animate={
                    reduce
                      ? { opacity: isSelected ? 1 : 0, scale: 1 }
                      : { opacity: isSelected ? 1 : 0, scale: isSelected ? 1 : 0.3 }
                  }
                  transition={reduce ? FADE_REDUCED_IN : SPRING_SNAPPY}
                  className="absolute inset-0 inline-flex items-center justify-center rounded-full bg-accent text-accent-fg"
                >
                  <svg viewBox="0 0 16 16" fill="none" className="size-3">
                    <motion.path
                      d="M3.8 8.2 6.6 11l5.6-5.8"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={false}
                      animate={{ pathLength: isSelected ? 1 : 0 }}
                      transition={
                        reduce
                          ? { duration: 0.01 }
                          : isSelected
                            ? { ...EASE_OUT, duration: 0.26, delay: 0.08 }
                            : { duration: 0.1 }
                      }
                    />
                  </svg>
                </motion.span>
              </span>

              {/* 中间截断文本 */}
              <span
                aria-hidden="true"
                className={cn(
                  "relative z-10 min-w-0 flex-1 truncate",
                  isSelected ? "font-medium text-fg" : "text-fg-secondary"
                )}
              >
                {option.label}
              </span>

              {/* 右侧百分比读数 */}
              <motion.span
                aria-hidden="true"
                initial={false}
                animate={
                  hasVoted
                    ? { opacity: 1, x: 0 }
                    : { opacity: 0, x: reduce ? 0 : 6 }
                }
                transition={
                  reduce
                    ? { duration: 0.01 }
                    : hasVoted
                      ? { ...EASE_OUT, duration: 0.24, delay: rowDelay }
                      : { duration: 0.14 }
                }
                className={cn(
                  "relative z-10 w-10 shrink-0 text-right text-xs font-medium",
                  isSelected ? "text-accent" : "text-fg-secondary"
                )}
              >
                {hasVoted ? (
                  <AnimatedInteger value={pct} delay={rowDelay} reduce={reduce} suffix="%" />
                ) : null}
              </motion.span>
            </motion.button>
          );
        })}
      </div>

      {/* 底部总票数与提示 */}
      <div className="mt-3 flex items-center justify-between text-[11px] text-fg-muted">
        <span>
          共 <AnimatedInteger value={stats.total} reduce={reduce} /> 票
        </span>
        <span>
          {hasVoted
            ? allowChange
              ? allowClear
                ? "可改投或再点撤销"
                : "点击他项可改投"
              : "已记录投票"
            : "点击任一选项投票"}
        </span>
      </div>

      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </fieldset>
  );
}
