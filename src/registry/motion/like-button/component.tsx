"use client";

import * as React from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";
import { EASE_LEAVE, EASE_OUT, PRESS_SCALE, SPRING_SNAPPY, rollRecipe } from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useTapGuard } from "@/lib/touch";

const HEART_PATH =
  "M12 20.4c-.35 0-.7-.12-.98-.35C7.05 16.72 3.5 13.5 3.5 9.4 3.5 6.52 5.74 4.3 8.55 4.3c1.46 0 2.86.67 3.45 1.8.59-1.13 1.99-1.8 3.45-1.8 2.81 0 5.05 2.22 5.05 5.1 0 4.1-3.55 7.32-7.52 10.65-.28.23-.63.35-.98.35Z";

interface SparkSpec {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
}

const SPARKS: SparkSpec[] = Array.from({ length: 8 }, (_, index) => {
  const angle = (index * Math.PI * 2) / 8 - Math.PI / 2;
  const far = index % 2 === 0;
  const distance = far ? 15 : 11;
  return {
    id: index,
    x: Number((Math.cos(angle) * distance).toFixed(2)),
    y: Number((Math.sin(angle) * distance).toFixed(2)),
    size: far ? 4 : 3,
    delay: far ? 0 : 0.04,
  };
});

function formatCount(value: number, compact?: boolean | "en" | "zh"): string {
  const safe = Math.max(0, Math.round(value));
  if (!compact) return String(safe);
  if (compact === "zh") {
    if (safe >= 10000) return `${(safe / 10000).toFixed(safe >= 100000 ? 0 : 1).replace(/\.0$/, "")}万`;
    return String(safe);
  }
  if (safe >= 1000000) return `${(safe / 1000000).toFixed(1).replace(/\.0$/, "")}M`;
  if (safe >= 1000) return `${(safe / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(safe);
}

function RollingText({
  text,
  direction,
  reduce,
}: {
  text: string;
  direction: 1 | -1;
  reduce: boolean;
}) {
  const chars = React.useMemo(() => Array.from(text), [text]);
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

export interface LikeButtonProps
  extends Omit<React.ComponentPropsWithRef<"button">, "children" | "onChange"> {
  /** 受控点赞状态 */
  liked?: boolean;
  /** 非受控初始点赞状态。默认 false */
  defaultLiked?: boolean;
  /** 点赞状态变更回调 */
  onLikedChange?: (liked: boolean) => void;
  /** 他人点赞基础计数，已点赞时自动加一 */
  count?: number;
  /** 是否显示计数。传入 count 时默认显示 */
  showCount?: boolean;
  /** 大数缩写模式：true 或 "en" 显示 1.2k，"zh" 显示 1.2万 */
  compactNumber?: boolean | "en" | "zh";
  /** 尺寸。默认 md */
  size?: "sm" | "md";
  /** 按钮可读名称。默认「点赞」 */
  label?: string;
  /** 开启交互音效。默认 true */
  sound?: boolean;
}

/**
 * 点赞按钮：点下时心形下压弹起，实心层由中心偏下向外绽开并抛出光环与八点火花，计数按位滚动。
 */
export function LikeButton({
  liked,
  defaultLiked = false,
  onLikedChange,
  count,
  showCount,
  compactNumber = false,
  size = "md",
  label = "点赞",
  sound = true,
  disabled = false,
  className,
  onClick,
  ref,
  ...rest
}: LikeButtonProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const tapGuard = useTapGuard();
  const [innerLiked, setInnerLiked] = React.useState(defaultLiked);
  const isLiked = liked ?? innerLiked;

  const [burstId, setBurstId] = React.useState(0);
  const [direction, setDirection] = React.useState<1 | -1>(1);
  const [announcement, setAnnouncement] = React.useState("");

  const heartScale = useMotionValue(1);
  const prevLikedRef = React.useRef(isLiked);

  const shouldShowCount = showCount ?? count !== undefined;
  const totalCount = Math.max(0, (count ?? 0) + (isLiked ? 1 : 0));
  const formattedCount = formatCount(totalCount, compactNumber);

  React.useEffect(() => {
    const prev = prevLikedRef.current;
    prevLikedRef.current = isLiked;
    if (prev === isLiked) return;
    setDirection(isLiked ? 1 : -1);
    if (isLiked && !reduce) {
      setBurstId((n) => n + 1);
      const dip = animate(heartScale, 0.7, { ...EASE_LEAVE, duration: 0.09 });
      dip.then(() => {
        animate(heartScale, 1, SPRING_SNAPPY);
      });
    } else {
      heartScale.set(1);
    }
  }, [heartScale, isLiked, reduce]);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || disabled) return;
    const next = !isLiked;
    if (liked === undefined) setInnerLiked(next);
    onLikedChange?.(next);
    if (sound) {
      playSound("tap", { pitch: next ? 1.24 : 0.82 });
    }
    const nextTotal = Math.max(0, (count ?? 0) + (next ? 1 : 0));
    if (next) {
      setAnnouncement(shouldShowCount ? `已点赞，共 ${nextTotal} 赞` : "已点赞");
    } else {
      setAnnouncement("已取消点赞");
    }
  };

  return (
    <span className="inline-flex items-center" {...tapGuard.handlers}>
      <motion.button
        ref={ref}
        type="button"
        data-slot="like-button"
        data-state={isLiked ? "liked" : "idle"}
        data-size={size}
        data-count={shouldShowCount ? formattedCount : undefined}
        disabled={disabled}
        aria-pressed={isLiked}
        aria-label={label}
        whileTap={reduce || disabled ? undefined : { scale: PRESS_SCALE }}
        transition={SPRING_SNAPPY}
        onClick={handleClick}
        className={cn(
          "relative inline-flex touch-manipulation select-none items-center justify-center rounded-pill border font-medium outline-none transition-[background-color,border-color,color] duration-150",
          "focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
          "disabled:pointer-events-none disabled:opacity-45",
          size === "sm"
            ? shouldShowCount
              ? "h-control-sm gap-1.5 px-3 text-xs"
              : "size-control-sm p-0 text-xs"
            : shouldShowCount
              ? "h-control-md gap-2 px-3.5 text-xs"
              : "size-control-md p-0 text-xs",
          isLiked
            ? "border-accent-border bg-accent-soft text-accent"
            : "border-line bg-surface text-fg-muted hover:bg-surface-hover hover:text-fg",
          className
        )}
        {...(rest as React.ComponentProps<typeof motion.button>)}
      >
        <span aria-hidden="true" className="relative inline-flex size-4 shrink-0 items-center justify-center">
          {/* 爆发光环与八点错落火花 */}
          {!reduce && burstId > 0 ? (
            <span key={burstId} className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <motion.span
                initial={{ scale: 0.3, opacity: 0.8 }}
                animate={{ scale: 1.9, opacity: 0 }}
                transition={{ ...EASE_OUT, duration: 0.4 }}
                className="absolute size-4 rounded-full border border-accent"
              />
              {SPARKS.map((spark) => (
                <motion.span
                  key={spark.id}
                  initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                  animate={{
                    x: spark.x,
                    y: spark.y,
                    scale: [0, 1.1, 0],
                    opacity: [1, 1, 0],
                  }}
                  transition={{ ...EASE_OUT, duration: 0.42, delay: spark.delay }}
                  style={{ width: spark.size, height: spark.size }}
                  className="absolute rounded-full bg-accent"
                />
              ))}
            </span>
          ) : null}

          {/* 心形主体：描边底层 + 圆弧裁切实心层 */}
          <motion.span
            style={{ scale: heartScale }}
            className="relative inline-flex size-4 items-center justify-center"
          >
            <svg viewBox="0 0 24 24" className="size-4 overflow-visible" fill="none">
              <path
                d={HEART_PATH}
                stroke="currentColor"
                strokeWidth={1.85}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <motion.svg
              viewBox="0 0 24 24"
              className="absolute inset-0 size-4 overflow-visible text-accent"
              fill="currentColor"
              initial={false}
              animate={
                reduce
                  ? { opacity: isLiked ? 1 : 0, clipPath: "circle(75% at 50% 55%)" }
                  : {
                      opacity: 1,
                      clipPath: isLiked ? "circle(75% at 50% 55%)" : "circle(0% at 50% 55%)",
                    }
              }
              transition={
                reduce
                  ? { duration: 0.08 }
                  : isLiked
                    ? { ...EASE_OUT, duration: 0.32 }
                    : { ...EASE_LEAVE, duration: 0.18 }
              }
            >
              <path d={HEART_PATH} />
            </motion.svg>
          </motion.span>
        </span>

        {shouldShowCount ? (
          <RollingText text={formattedCount} direction={direction} reduce={reduce} />
        ) : null}
      </motion.button>
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </span>
  );
}
