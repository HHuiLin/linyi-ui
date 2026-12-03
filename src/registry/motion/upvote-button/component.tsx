"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";
import {
  EASE_LEAVE,
  EASE_OUT,
  FADE_REDUCED_IN,
  FADE_REDUCED_OUT,
  PRESS_SCALE_SMALL,
  SPRING_SWAP,
  rollRecipe,
} from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useTapGuard } from "@/lib/touch";

const ARROW_PATH = "M12 5.25 18.25 14.5h-4.1v4.25h-4.3V14.5H5.75L12 5.25Z";

function RollingCount({
  count,
  direction,
  reduce,
}: {
  count: number;
  direction: 1 | -1;
  reduce: boolean;
}) {
  const chars = React.useMemo(() => Array.from(String(Math.max(0, Math.round(count)))), [count]);
  const recipe = rollRecipe(reduce, "%", direction);

  return (
    <span aria-hidden="true" className="inline-flex items-center font-mono-num tabular-nums leading-none">
      {chars.map((char, idx) => (
        <span
          key={`${chars.length - idx}`}
          className="relative inline-flex h-[1.15em] items-center justify-center overflow-hidden"
        >
          <span className="invisible">{char}</span>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={`${char}-${idx}`}
              {...recipe}
              className="absolute inset-0 inline-flex items-center justify-center"
            >
              {char}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}

export interface UpvoteButtonProps
  extends Omit<React.ComponentPropsWithRef<"button">, "children" | "onChange"> {
  /** 受控赞同状态 */
  upvoted?: boolean;
  /** 非受控初始赞同状态。默认 false */
  defaultUpvoted?: boolean;
  /** 赞同状态变更回调 */
  onUpvotedChange?: (upvoted: boolean) => void;
  /** 基础票数，已赞同时自动加一。默认 0 */
  count?: number;
  /** 排布方向：横排胶囊或竖排方块。默认 horizontal */
  orientation?: "horizontal" | "vertical";
  /** 按钮可读名称。默认「赞同」 */
  label?: string;
  /** 开启交互音效。默认 true */
  sound?: boolean;
}

/**
 * 赞同按钮：点击时底色自下而上升满，箭头沿方向穿越槽位，顶部飘出 +1 且票数按位滚动。
 */
export function UpvoteButton({
  upvoted,
  defaultUpvoted = false,
  onUpvotedChange,
  count = 0,
  orientation = "horizontal",
  label = "赞同",
  sound = true,
  disabled = false,
  className,
  onClick,
  ref,
  ...rest
}: UpvoteButtonProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const tapGuard = useTapGuard();
  const [innerUpvoted, setInnerUpvoted] = React.useState(defaultUpvoted);
  const isUpvoted = upvoted ?? innerUpvoted;

  const [direction, setDirection] = React.useState<1 | -1>(1);
  const [floats, setFloats] = React.useState<number[]>([]);
  const [announcement, setAnnouncement] = React.useState("");
  const floatSeq = React.useRef(0);
  const prevUpvotedRef = React.useRef(isUpvoted);
  const timersRef = React.useRef<number[]>([]);

  const totalCount = Math.max(0, count + (isUpvoted ? 1 : 0));

  const removeFloat = React.useCallback((id: number) => {
    setFloats((list) => list.filter((item) => item !== id));
  }, []);

  const spawnFloat = React.useCallback(() => {
    if (reduce) return;
    floatSeq.current += 1;
    const id = floatSeq.current;
    setFloats((list) => [...list.slice(-3), id]);
    const timer = window.setTimeout(() => {
      removeFloat(id);
    }, 1000);
    timersRef.current.push(timer);
  }, [reduce, removeFloat]);

  React.useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, []);

  React.useEffect(() => {
    const prev = prevUpvotedRef.current;
    prevUpvotedRef.current = isUpvoted;
    if (prev === isUpvoted) return;
    setDirection(isUpvoted ? 1 : -1);
    if (isUpvoted) {
      spawnFloat();
    }
  }, [isUpvoted, spawnFloat]);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || disabled) return;
    const next = !isUpvoted;
    if (upvoted === undefined) {
      prevUpvotedRef.current = next;
      setDirection(next ? 1 : -1);
      setInnerUpvoted(next);
      if (next) spawnFloat();
    }
    onUpvotedChange?.(next);
    if (sound) {
      playSound("toggle", { on: next });
    }
    const nextTotal = Math.max(0, count + (next ? 1 : 0));
    setAnnouncement(next ? `已赞同，共 ${nextTotal} 票` : `已取消赞同，共 ${nextTotal} 票`);
  };

  const arrowEnter = reduce ? { opacity: 0 } : { opacity: 0, y: direction === 1 ? "110%" : "-110%" };
  const arrowAnimate = reduce
    ? { opacity: 1, transition: FADE_REDUCED_IN }
    : { opacity: 1, y: "0%", transition: SPRING_SWAP };
  const arrowExit = reduce
    ? { opacity: 0, transition: FADE_REDUCED_OUT }
    : { opacity: 0, y: direction === 1 ? "-110%" : "110%", transition: EASE_LEAVE };

  const isVertical = orientation === "vertical";

  return (
    <span className="relative inline-flex items-center justify-center" {...tapGuard.handlers}>
      {/* 按钮外顶部飘浮 +1（不被按钮内层裁切） */}
      {!reduce ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-0.5 -translate-x-1/2"
        >
          {floats.map((id) => (
            <motion.span
              key={id}
              initial={{ opacity: 0, y: 4, scale: 0.85 }}
              animate={{ opacity: [0, 1, 1, 0], y: -20, scale: 1 }}
              transition={{
                ...EASE_OUT,
                duration: 0.65,
                opacity: { duration: 0.65, times: [0, 0.2, 0.65, 1] },
              }}
              onAnimationComplete={() => removeFloat(id)}
              className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono-num text-[11px] font-semibold text-accent"
            >
              +1
            </motion.span>
          ))}
        </span>
      ) : null}

      <motion.button
        ref={ref}
        type="button"
        data-slot="upvote-button"
        data-orientation={orientation}
        data-state={isUpvoted ? "upvoted" : "idle"}
        disabled={disabled}
        aria-pressed={isUpvoted}
        aria-label={label}
        whileTap={reduce || disabled ? undefined : { scale: PRESS_SCALE_SMALL }}
        transition={SPRING_SWAP}
        onClick={handleClick}
        className={cn(
          "relative inline-flex touch-manipulation select-none items-center justify-center overflow-hidden border font-medium outline-none transition-[border-color,color,background-color] duration-150",
          "focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
          "disabled:pointer-events-none disabled:opacity-45",
          isVertical
            ? "min-w-12 flex-col gap-0.5 rounded-control px-2.5 py-2 text-xs"
            : "h-control-md flex-row gap-1.5 rounded-pill px-3.5 text-xs",
          isUpvoted
            ? "border-accent bg-surface text-accent-fg"
            : "border-line bg-surface text-fg hover:bg-surface-hover",
          className
        )}
        {...(rest as React.ComponentProps<typeof motion.button>)}
      >
        {/* 自下而上升满的填充层 */}
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{
            clipPath: isUpvoted ? "inset(0% 0 0 0)" : "inset(100% 0 0 0)",
          }}
          transition={
            reduce
              ? { duration: 0.08 }
              : isUpvoted
                ? { ...EASE_OUT, duration: 0.34 }
                : { ...EASE_LEAVE, duration: 0.24 }
          }
          className="pointer-events-none absolute inset-0 bg-accent"
        />

        {/* 箭头裁切槽 */}
        <span
          aria-hidden="true"
          className="relative z-[1] inline-flex size-4 shrink-0 items-center justify-center overflow-hidden"
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.svg
              key={isUpvoted ? "filled" : "outline"}
              viewBox="0 0 24 24"
              className="size-4"
              initial={arrowEnter}
              animate={arrowAnimate}
              exit={arrowExit}
            >
              <path
                d={ARROW_PATH}
                fill={isUpvoted ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinejoin="round"
              />
            </motion.svg>
          </AnimatePresence>
        </span>

        {/* 滚动票数 */}
        <span className="relative z-[1] inline-flex items-center">
          <RollingCount count={totalCount} direction={direction} reduce={reduce} />
        </span>
      </motion.button>

      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </span>
  );
}
