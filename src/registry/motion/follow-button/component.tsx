"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";
import {
  EASE_OUT,
  PRESS_SCALE_SMALL,
  SPRING_SWAP,
  swapIconRecipe,
  swapTextRecipe,
} from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useHoverCapable, useTapGuard } from "@/lib/touch";

type FollowPhase = "idle" | "loading" | "confirmed" | "following";
type GlyphKind = "plus" | "check" | "cross";

const GLYPH_LINES: Record<
  GlyphKind,
  [{ x1: number; y1: number; x2: number; y2: number }, { x1: number; y1: number; x2: number; y2: number }]
> = {
  plus: [
    { x1: 3.25, y1: 8, x2: 12.75, y2: 8 },
    { x1: 8, y1: 3.25, x2: 8, y2: 12.75 },
  ],
  check: [
    { x1: 3.3, y1: 8.35, x2: 6.65, y2: 11.65 },
    { x1: 6.65, y1: 11.65, x2: 12.9, y2: 4.85 },
  ],
  cross: [
    { x1: 4.2, y1: 4.2, x2: 11.8, y2: 11.8 },
    { x1: 11.8, y1: 4.2, x2: 4.2, y2: 11.8 },
  ],
};

function MorphGlyph({
  kind,
  drawCheck,
  reduce,
}: {
  kind: GlyphKind;
  drawCheck: boolean;
  reduce: boolean;
}) {
  const [line1, line2] = GLYPH_LINES[kind];
  const transition = reduce ? { duration: 0.08 } : SPRING_SWAP;

  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-4">
      <motion.line
        initial={drawCheck && !reduce ? { ...line1, pathLength: 0 } : false}
        animate={{ ...line1, pathLength: 1 }}
        transition={
          drawCheck && !reduce
            ? {
                ...transition,
                pathLength: { ...EASE_OUT, duration: 0.18, delay: 0 },
              }
            : transition
        }
        stroke="currentColor"
        strokeWidth={1.85}
        strokeLinecap="round"
      />
      <motion.line
        initial={drawCheck && !reduce ? { ...line2, pathLength: 0 } : false}
        animate={{ ...line2, pathLength: 1 }}
        transition={
          drawCheck && !reduce
            ? {
                ...transition,
                pathLength: { ...EASE_OUT, duration: 0.2, delay: 0.08 },
              }
            : transition
        }
        stroke="currentColor"
        strokeWidth={1.85}
        strokeLinecap="round"
      />
    </svg>
  );
}

export interface FollowButtonProps
  extends Omit<React.ComponentPropsWithRef<"button">, "children" | "onChange"> {
  /** 受控关注状态 */
  followed?: boolean;
  /** 非受控初始关注状态。默认 false */
  defaultFollowed?: boolean;
  /** 关注状态变化回调，可返回 Promise；拒绝时自动回退并播报失败 */
  onFollowedChange?: (followed: boolean) => void | Promise<void>;
  /** 被关注对象名称，传入后拼入按钮读屏名称 */
  username?: string;
  /** 未关注文字。默认「关注」 */
  followLabel?: string;
  /** 已关注文字。默认「已关注」 */
  followingLabel?: string;
  /** 悬停取消文字。默认「取消关注」 */
  unfollowLabel?: string;
  /** 加载拍最短可读时长（毫秒）。默认 700 */
  loadingDurationMs?: number;
  /** 画勾确认拍停留时长（毫秒）。默认 480 */
  confirmedDurationMs?: number;
  /** 尺寸。默认 md */
  size?: "sm" | "md";
  /** 开启交互音效。默认 true */
  sound?: boolean;
}

/**
 * 关注按钮：点击后依次走收圆转圈、画勾确认与展开已关注三拍节奏，两笔路径在加号、对勾与叉号间直接形变。
 */
export function FollowButton({
  followed,
  defaultFollowed = false,
  onFollowedChange,
  username,
  followLabel = "关注",
  followingLabel = "已关注",
  unfollowLabel = "取消关注",
  loadingDurationMs = 700,
  confirmedDurationMs = 480,
  size = "md",
  sound = true,
  disabled = false,
  className,
  onClick,
  ref,
  ...rest
}: FollowButtonProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const hoverCapable = useHoverCapable();
  const tapGuard = useTapGuard();

  const [innerFollowed, setInnerFollowed] = React.useState(defaultFollowed);
  const isFollowed = followed ?? innerFollowed;

  const [phase, setPhase] = React.useState<FollowPhase>(isFollowed ? "following" : "idle");
  const [hovered, setHovered] = React.useState(false);
  const [hoverArmed, setHoverArmed] = React.useState(isFollowed);
  const [announcement, setAnnouncement] = React.useState("");

  const sessionRef = React.useRef(0);
  const timersRef = React.useRef<number[]>([]);
  const mountedRef = React.useRef(true);
  const contentMeasureRef = React.useRef<HTMLSpanElement>(null);
  const [measuredWidth, setMeasuredWidth] = React.useState<number | null>(null);

  const clearTimers = React.useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimers();
    };
  }, [clearTimers]);

  // 外部受控状态变化时同步阶段（避免打断正在进行的三拍动画）
  React.useEffect(() => {
    if (followed === undefined) return;
    if (followed && phase === "idle") {
      setPhase("following");
      setHoverArmed(true);
    } else if (!followed && phase === "following") {
      setPhase("idle");
      setHoverArmed(false);
    }
  }, [followed, phase]);

  const showUnfollow = phase === "following" && hoverCapable && hoverArmed && hovered && !disabled;
  const isCircle = phase === "loading" || phase === "confirmed";
  const currentLabel = showUnfollow
    ? unfollowLabel
    : phase === "following"
      ? followingLabel
      : phase === "idle"
        ? followLabel
        : "";

  const circlePx = size === "sm" ? 32 : 36;
  const padX = size === "sm" ? 24 : 28;

  React.useLayoutEffect(() => {
    if (isCircle) {
      setMeasuredWidth(circlePx);
      return;
    }
    const el = contentMeasureRef.current;
    if (!el) return;
    const update = () => {
      const w = Math.ceil(el.getBoundingClientRect().width || el.offsetWidth);
      if (w > 0) setMeasuredWidth(Math.max(circlePx, w + padX));
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [circlePx, currentLabel, isCircle, padX, size]);

  const waitMs = (ms: number) =>
    new Promise<void>((resolve) => {
      const id = window.setTimeout(resolve, ms);
      timersRef.current.push(id);
    });

  const handleClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || disabled || phase === "loading" || phase === "confirmed") return;

    sessionRef.current += 1;
    const session = sessionRef.current;
    clearTimers();

    // 已关注 -> 取消关注
    if (phase === "following") {
      try {
        const result = onFollowedChange?.(false);
        if (result && typeof (result as Promise<void>).then === "function") {
          await result;
        }
        if (!mountedRef.current || sessionRef.current !== session) return;
        if (followed === undefined) setInnerFollowed(false);
        setPhase("idle");
        setHoverArmed(false);
        if (sound) playSound("tap", { pitch: 0.85 });
        setAnnouncement("已取消关注");
      } catch {
        if (!mountedRef.current || sessionRef.current !== session) return;
        setAnnouncement("取消关注未完成，请重试");
      }
      return;
    }

    // 未关注 -> 关注
    if (reduce) {
      try {
        const result = onFollowedChange?.(true);
        if (result && typeof (result as Promise<void>).then === "function") {
          setPhase("loading");
          await result;
        }
        if (!mountedRef.current || sessionRef.current !== session) return;
        if (followed === undefined) setInnerFollowed(true);
        setPhase("following");
        setHoverArmed(false);
        if (sound) playSound("toggle", { on: true });
        setAnnouncement("已关注");
      } catch {
        if (!mountedRef.current || sessionRef.current !== session) return;
        setPhase("idle");
        setAnnouncement("关注未完成，请重试");
      }
      return;
    }

    // 三拍节奏：收圆转圈 -> 画勾确认 -> 展开已关注
    setPhase("loading");
    if (sound) playSound("tap", { pitch: 1.1 });

    try {
      const maybePromise = onFollowedChange?.(true);
      if (maybePromise && typeof (maybePromise as Promise<void>).then === "function") {
        await Promise.all([maybePromise, waitMs(loadingDurationMs)]);
      } else {
        await waitMs(loadingDurationMs);
      }
      if (!mountedRef.current || sessionRef.current !== session) return;

      if (followed === undefined) setInnerFollowed(true);
      setPhase("confirmed");
      if (sound) playSound("toggle", { on: true });

      await waitMs(confirmedDurationMs);
      if (!mountedRef.current || sessionRef.current !== session) return;

      setPhase("following");
      setHoverArmed(false);
      setAnnouncement("已关注");
    } catch {
      if (!mountedRef.current || sessionRef.current !== session) return;
      setPhase("idle");
      setAnnouncement("关注未完成，请重试");
    }
  };

  const iconRecipe = swapIconRecipe(reduce);
  const textRecipe = swapTextRecipe(reduce);
  const glyphKind: GlyphKind = showUnfollow
    ? "cross"
    : phase === "confirmed" || phase === "following"
      ? "check"
      : "plus";

  const accessibleName = username ? `${followLabel}${username}` : followLabel;
  const pressedState = phase === "following" || phase === "confirmed" || isFollowed;

  return (
    <span className="inline-flex items-center" {...tapGuard.handlers}>
      <motion.button
        ref={ref}
        type="button"
        data-slot="follow-button"
        data-state={showUnfollow ? "unfollow" : phase}
        data-size={size}
        disabled={disabled}
        aria-label={accessibleName}
        aria-pressed={pressedState}
        aria-busy={phase === "loading" || undefined}
        initial={false}
        animate={{ width: measuredWidth ?? "auto" }}
        whileTap={reduce || disabled || isCircle ? undefined : { scale: PRESS_SCALE_SMALL }}
        transition={reduce ? { duration: 0 } : SPRING_SWAP}
        onClick={handleClick}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => {
          setHovered(false);
          if (phase === "following") setHoverArmed(true);
        }}
        className={cn(
          "relative inline-flex touch-manipulation select-none items-center justify-center overflow-hidden rounded-pill border font-medium outline-none transition-[background-color,border-color,color] duration-150",
          "focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
          "disabled:pointer-events-none disabled:opacity-45",
          size === "sm" ? "h-control-sm text-xs" : "h-control-md text-xs",
          showUnfollow
            ? "border-danger-border bg-danger-soft text-danger"
            : phase === "following"
              ? "border-line-strong bg-surface text-fg hover:bg-surface-hover"
              : "border-accent bg-accent text-accent-fg hover:bg-accent-hover",
          className
        )}
        {...(rest as React.ComponentProps<typeof motion.button>)}
      >
        {/* 隐形测量副本，计算非圆形阶段精确宽度 */}
        <span
          ref={contentMeasureRef}
          aria-hidden="true"
          className="pointer-events-none invisible absolute inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <span className="size-4 shrink-0" />
          {currentLabel ? <span>{currentLabel}</span> : null}
        </span>

        <span
          aria-hidden="true"
          className={cn("inline-flex items-center justify-center whitespace-nowrap", !isCircle && "gap-1.5")}
        >
          {/* 16px 图标槽 */}
          <span className="relative inline-grid size-4 shrink-0 place-items-center">
            <AnimatePresence initial={false} mode="popLayout">
              {phase === "loading" ? (
                <motion.span
                  key="spinner"
                  {...iconRecipe}
                  className="col-start-1 row-start-1 inline-flex size-4 items-center justify-center"
                >
                  <motion.svg
                    viewBox="0 0 16 16"
                    fill="none"
                    className="size-4"
                    animate={reduce ? undefined : { rotate: 360 }}
                    transition={
                      reduce ? undefined : { repeat: Infinity, duration: 0.8, ease: "linear" }
                    }
                  >
                    <circle
                      cx="8"
                      cy="8"
                      r="5.5"
                      stroke="currentColor"
                      strokeOpacity={0.28}
                      strokeWidth={1.75}
                    />
                    <path
                      d="M8 2.5A5.5 5.5 0 0 1 13.5 8"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                    />
                  </motion.svg>
                </motion.span>
              ) : (
                <motion.span
                  key="morph-glyph"
                  {...iconRecipe}
                  className="col-start-1 row-start-1 inline-flex size-4 items-center justify-center"
                >
                  <MorphGlyph
                    kind={glyphKind}
                    drawCheck={phase === "confirmed"}
                    reduce={reduce}
                  />
                </motion.span>
              )}
            </AnimatePresence>
          </span>

          {/* 可收折文字槽 */}
          {!isCircle ? (
            <span className="relative inline-grid place-items-center overflow-hidden whitespace-nowrap">
              <span className="invisible col-start-1 row-start-1">{currentLabel}</span>
              <AnimatePresence initial={false} mode="popLayout">
                <motion.span
                  key={currentLabel}
                  {...textRecipe}
                  className="col-start-1 row-start-1 inline-block whitespace-nowrap"
                >
                  {currentLabel}
                </motion.span>
              </AnimatePresence>
            </span>
          ) : null}
        </span>
      </motion.button>

      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </span>
  );
}
