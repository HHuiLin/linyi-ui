"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";
import {
  EASE_EXIT,
  EASE_OUT,
  FADE_REDUCED_IN,
  FADE_REDUCED_OUT,
  PRESS_SCALE_SMALL,
  SPRING_BOUNCY,
  SPRING_SWAP,
  swapTextRecipe,
} from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useTapGuard } from "@/lib/touch";

const BOOKMARK_PATH =
  "M6.5 4.25h11a1.25 1.25 0 0 1 1.25 1.25v14.2c0 .6-.68.96-1.18.62L12 16.55l-5.57 3.77c-.5.34-1.18-.02-1.18-.62V5.5A1.25 1.25 0 0 1 6.5 4.25Z";

const CHECK_PATH = "M9.3 10.6 11.25 12.55 15 8.8";

export interface BookmarkButtonProps
  extends Omit<React.ComponentPropsWithRef<"button">, "children" | "onChange"> {
  /** 受控收藏状态 */
  bookmarked?: boolean;
  /** 非受控初始收藏状态。默认 false */
  defaultBookmarked?: boolean;
  /** 收藏状态变化回调 */
  onBookmarkedChange?: (bookmarked: boolean) => void;
  /** 是否显示文字。默认 true */
  showLabel?: boolean;
  /** 尺寸。默认 md */
  size?: "sm" | "md";
  /** 未收藏文字。默认「收藏」 */
  label?: string;
  /** 已收藏文字。默认「已收藏」 */
  bookmarkedLabel?: string;
  /** 被收藏条目名称，传入后自动拼入可读名称 */
  itemName?: string;
  /** 开启交互音效。默认 true */
  sound?: boolean;
}

/**
 * 收藏按钮：实心丝带从裁剪视口上方落入书签框并描出反色对勾，取消时先撤勾再抽走。
 */
export function BookmarkButton({
  bookmarked,
  defaultBookmarked = false,
  onBookmarkedChange,
  showLabel = true,
  size = "md",
  label = "收藏",
  bookmarkedLabel = "已收藏",
  itemName,
  sound = true,
  disabled = false,
  className,
  onClick,
  ref,
  ...rest
}: BookmarkButtonProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const tapGuard = useTapGuard();
  const clipId = React.useId().replace(/:/g, "");
  const [innerBookmarked, setInnerBookmarked] = React.useState(defaultBookmarked);
  const isBookmarked = bookmarked ?? innerBookmarked;
  const [announcement, setAnnouncement] = React.useState("");

  const textRecipe = swapTextRecipe(reduce);
  const accessibleName = itemName ? `${label}${itemName}` : label;
  const displayLabel = isBookmarked ? bookmarkedLabel : label;
  const labelMeasureRef = React.useRef<HTMLSpanElement>(null);
  const [labelWidth, setLabelWidth] = React.useState<number | null>(null);

  React.useLayoutEffect(() => {
    if (!showLabel) return;
    const el = labelMeasureRef.current;
    if (!el) return;
    const measure = () => {
      const next = Math.ceil(el.getBoundingClientRect().width || el.offsetWidth);
      if (next > 0) setLabelWidth(next);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [displayLabel, showLabel, size]);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || disabled) return;
    const next = !isBookmarked;
    if (bookmarked === undefined) setInnerBookmarked(next);
    onBookmarkedChange?.(next);
    if (sound) {
      if (next) playSound("wood", { pitch: 1.06 });
      else playSound("tap", { pitch: 0.8 });
    }
    if (itemName) {
      setAnnouncement(next ? `已收藏${itemName}` : `已取消收藏${itemName}`);
    } else {
      setAnnouncement(next ? "已收藏" : "已取消收藏");
    }
  };

  return (
    <span className="inline-flex items-center" {...tapGuard.handlers}>
      <motion.button
        ref={ref}
        type="button"
        data-slot="bookmark-button"
        data-state={isBookmarked ? "bookmarked" : "idle"}
        data-size={size}
        disabled={disabled}
        aria-pressed={isBookmarked}
        aria-label={accessibleName}
        whileTap={reduce || disabled ? undefined : { scale: PRESS_SCALE_SMALL }}
        transition={SPRING_SWAP}
        onClick={handleClick}
        className={cn(
          "relative inline-flex touch-manipulation select-none items-center justify-center rounded-pill border font-medium outline-none transition-[background-color,border-color,color] duration-150",
          "focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
          "disabled:pointer-events-none disabled:opacity-45",
          size === "sm"
            ? showLabel
              ? "h-control-sm gap-1.5 px-3 text-xs"
              : "size-control-sm p-0 text-xs"
            : showLabel
              ? "h-control-md gap-2 px-3.5 text-xs"
              : "size-control-md p-0 text-xs",
          isBookmarked
            ? "border-accent-border bg-accent-soft text-accent"
            : "border-line bg-surface text-fg hover:bg-surface-hover",
          className
        )}
        {...(rest as React.ComponentProps<typeof motion.button>)}
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="size-4 shrink-0 overflow-visible"
          fill="none"
        >
          <defs>
            <clipPath id={`bm-${clipId}`}>
              <path d={BOOKMARK_PATH} />
            </clipPath>
          </defs>

          {/* 描边外框 */}
          <path
            d={BOOKMARK_PATH}
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinejoin="round"
          />

          {/* 裁剪视口内的实心丝带与反色对勾 */}
          <g clipPath={`url(#bm-${clipId})`}>
            <motion.g
              initial={false}
              animate={
                reduce
                  ? { y: 0, opacity: isBookmarked ? 1 : 0 }
                  : { y: isBookmarked ? 0 : -24, opacity: 1 }
              }
              transition={
                reduce
                  ? isBookmarked
                    ? FADE_REDUCED_IN
                    : FADE_REDUCED_OUT
                  : isBookmarked
                    ? SPRING_BOUNCY
                    : { ...EASE_EXIT, duration: 0.2, delay: 0.08 }
              }
            >
              <path d={BOOKMARK_PATH} fill="currentColor" />
              <motion.path
                d={CHECK_PATH}
                stroke="var(--bg-surface)"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={false}
                animate={
                  reduce
                    ? { pathLength: 1, opacity: isBookmarked ? 1 : 0 }
                    : { pathLength: isBookmarked ? 1 : 0, opacity: isBookmarked ? 1 : 0 }
                }
                transition={
                  reduce
                    ? { duration: 0.08 }
                    : isBookmarked
                      ? { ...EASE_OUT, duration: 0.22, delay: 0.16 }
                      : { ...EASE_EXIT, duration: 0.1 }
                }
              />
            </motion.g>
          </g>
        </svg>

        {showLabel ? (
          <motion.span
            aria-hidden="true"
            initial={false}
            animate={{ width: labelWidth ?? "auto" }}
            transition={reduce ? { duration: 0 } : SPRING_SWAP}
            className="relative inline-flex h-[1.25em] items-center justify-center overflow-hidden whitespace-nowrap"
          >
            <span ref={labelMeasureRef} className="invisible whitespace-nowrap">
              {displayLabel}
            </span>
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={displayLabel}
                {...textRecipe}
                className="absolute inset-0 inline-flex items-center justify-center whitespace-nowrap"
              >
                {displayLabel}
              </motion.span>
            </AnimatePresence>
          </motion.span>
        ) : null}
      </motion.button>
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </span>
  );
}
