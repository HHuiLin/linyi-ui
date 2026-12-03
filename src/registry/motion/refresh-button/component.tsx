"use client";

import * as React from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotionConfig,
} from "motion/react";
import { cn } from "@/lib/cn";
import {
  EASE_OUT,
  PRESS_SCALE_SMALL,
  SPRING_SWAP,
  swapIconRecipe,
  swapTextRecipe,
} from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useTapGuard } from "@/lib/touch";

type RefreshPhase = "idle" | "refreshing" | "settling" | "updated";

const RING_PATH = "M12 4.25a7.75 7.75 0 1 1-6.56 3.63";
const ARROW_HEAD_PATH = "M11.6 1.9 14.3 4.35 11.45 6.65";
const CHECK_PATH = "M4.5 12.2 9.5 17.1 19.5 7.1";

export interface RefreshButtonProps
  extends Omit<React.ComponentPropsWithRef<"button">, "children" | "onChange"> {
  /** 点击刷新时触发，可返回 Promise；拒绝时退回静止并播报失败 */
  onRefresh?: () => void | Promise<void>;
  /** 外部受控加载态，由 true 变为 false 时自动执行滑行转正与已更新提示 */
  refreshing?: boolean;
  /** 是否显示文字槽。默认 true */
  showLabel?: boolean;
  /** 静止态文字。默认「刷新」 */
  idleLabel?: string;
  /** 刷新中文字。默认「刷新中」 */
  refreshingLabel?: string;
  /** 已更新文字。默认「已更新」 */
  updatedLabel?: string;
  /** 最短可读刷新时长（毫秒）。默认 1100 */
  minRefreshMs?: number;
  /** 已更新停留时长（毫秒）。默认 1600 */
  updatedDurationMs?: number;
  /** 尺寸。默认 md */
  size?: "sm" | "md";
  /** 开启交互音效。默认 true */
  sound?: boolean;
}

/**
 * 刷新按钮：点击先逆向蓄力再加速起转，旋转时箭尖收起、圆弧呼吸，结束时惯性滑行转正并翻成对勾。
 */
export function RefreshButton({
  onRefresh,
  refreshing: controlledRefreshing,
  showLabel = true,
  idleLabel = "刷新",
  refreshingLabel = "刷新中",
  updatedLabel = "已更新",
  minRefreshMs = 1100,
  updatedDurationMs = 1600,
  size = "md",
  sound = true,
  disabled = false,
  className,
  onClick,
  ref,
  ...rest
}: RefreshButtonProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const tapGuard = useTapGuard();
  const [phase, setPhase] = React.useState<RefreshPhase>(
    controlledRefreshing ? "refreshing" : "idle"
  );
  const [announcement, setAnnouncement] = React.useState("");

  const rotate = useMotionValue(0);
  const animRef = React.useRef<ReturnType<typeof animate> | null>(null);
  const timersRef = React.useRef<number[]>([]);
  const sessionRef = React.useRef(0);
  const mountedRef = React.useRef(true);
  const prevControlledRef = React.useRef<boolean | undefined>(controlledRefreshing);

  const labelMeasureRef = React.useRef<HTMLSpanElement>(null);
  const [labelWidth, setLabelWidth] = React.useState<number | null>(null);

  const stopMotion = React.useCallback(() => {
    animRef.current?.stop();
    animRef.current = null;
  }, []);

  const clearTimers = React.useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  const schedule = React.useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const waitMs = React.useCallback(
    (ms: number) =>
      new Promise<void>((resolve) => {
        schedule(resolve, ms);
      }),
    [schedule]
  );

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopMotion();
      clearTimers();
    };
  }, [clearTimers, stopMotion]);

  const startSpinSequence = React.useCallback(
    (session: number) => {
      stopMotion();
      if (reduce) return;
      rotate.set(0);
      // 1. 逆时针回拉 -40° 蓄力
      animRef.current = animate(rotate, -40, { ...EASE_OUT, duration: 0.18 });
      schedule(() => {
        if (!mountedRef.current || sessionRef.current !== session) return;
        // 2. 加速转完第一圈
        stopMotion();
        animRef.current = animate(rotate, 320, { duration: 0.5, ease: [0.4, 0, 1, 1] });
        schedule(() => {
          if (!mountedRef.current || sessionRef.current !== session) return;
          // 3. 每圈 600ms 线性匀速循环
          stopMotion();
          const base = rotate.get();
          animRef.current = animate(rotate, base + 360, {
            duration: 0.6,
            ease: "linear",
            repeat: Infinity,
          });
        }, 500);
      }, 180);
    },
    [reduce, rotate, schedule, stopMotion]
  );

  const settleToUpdated = React.useCallback(
    async (session: number) => {
      if (!mountedRef.current || sessionRef.current !== session) return;

      if (!reduce) {
        setPhase("settling");
        stopMotion();
        const currentAngle = rotate.get();
        const targetAngle = Math.ceil((currentAngle + 180) / 360) * 360;
        animRef.current = animate(rotate, targetAngle, { ...EASE_OUT, duration: 0.65 });
        await waitMs(650);
        if (!mountedRef.current || sessionRef.current !== session) return;
      }

      setPhase("updated");
      if (sound) playSound("success");
      setAnnouncement(updatedLabel);

      await waitMs(updatedDurationMs);
      if (!mountedRef.current || sessionRef.current !== session) return;

      stopMotion();
      rotate.set(0);
      setPhase("idle");
    },
    [reduce, rotate, sound, stopMotion, updatedDurationMs, updatedLabel, waitMs]
  );

  // 响应外部受控 refreshing 属性变化
  React.useEffect(() => {
    const prev = prevControlledRef.current;
    prevControlledRef.current = controlledRefreshing;
    if (controlledRefreshing === undefined || prev === controlledRefreshing) return;

    sessionRef.current += 1;
    const session = sessionRef.current;
    clearTimers();

    if (controlledRefreshing) {
      setPhase("refreshing");
      setAnnouncement("正在刷新");
      startSpinSequence(session);
    } else if (prev === true) {
      void settleToUpdated(session);
    }
  }, [clearTimers, controlledRefreshing, settleToUpdated, startSpinSequence]);

  const currentLabel =
    phase === "refreshing" || phase === "settling"
      ? refreshingLabel
      : phase === "updated"
        ? updatedLabel
        : idleLabel;

  React.useLayoutEffect(() => {
    if (!showLabel) return;
    const el = labelMeasureRef.current;
    if (!el) return;
    const measure = () => {
      const w = Math.ceil(el.getBoundingClientRect().width || el.offsetWidth);
      if (w > 0) setLabelWidth(w);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [currentLabel, showLabel, size]);

  const handleClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || disabled || phase === "refreshing" || phase === "settling") {
      return;
    }

    // 外部受控时只通知回调，动画由 controlledRefreshing 驱动
    if (controlledRefreshing !== undefined) {
      if (sound) playSound("tap", { pitch: 1.05 });
      onRefresh?.();
      return;
    }

    sessionRef.current += 1;
    const session = sessionRef.current;
    clearTimers();
    stopMotion();

    setPhase("refreshing");
    setAnnouncement("正在刷新");
    if (sound) playSound("tap", { pitch: 1.05 });
    startSpinSequence(session);

    try {
      const maybePromise = onRefresh?.();
      const floorMs = reduce ? Math.min(minRefreshMs, 240) : minRefreshMs;
      if (maybePromise && typeof (maybePromise as Promise<void>).then === "function") {
        await Promise.all([maybePromise, waitMs(floorMs)]);
      } else {
        await waitMs(floorMs);
      }
      if (!mountedRef.current || sessionRef.current !== session) return;
      await settleToUpdated(session);
    } catch {
      if (!mountedRef.current || sessionRef.current !== session) return;
      stopMotion();
      rotate.set(0);
      setPhase("idle");
      setAnnouncement("刷新失败，请重试");
    }
  };

  const iconRecipe = swapIconRecipe(reduce);
  const textRecipe = swapTextRecipe(reduce);
  const isBusy = phase === "refreshing" || phase === "settling";
  const isSpinning = phase === "refreshing";

  return (
    <span className="inline-flex items-center" {...tapGuard.handlers}>
      <motion.button
        ref={ref}
        type="button"
        data-slot="refresh-button"
        data-state={phase}
        data-size={size}
        disabled={disabled}
        aria-busy={isBusy || undefined}
        aria-label={showLabel ? undefined : currentLabel}
        whileTap={reduce || disabled || isBusy ? undefined : { scale: PRESS_SCALE_SMALL }}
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
          phase === "updated"
            ? "border-accent-border bg-accent-soft text-accent"
            : "border-line bg-surface text-fg hover:bg-surface-hover",
          className
        )}
        {...(rest as React.ComponentProps<typeof motion.button>)}
      >
        <span
          aria-hidden="true"
          className="relative inline-grid size-4 shrink-0 place-items-center"
        >
          <AnimatePresence initial={false} mode="popLayout">
            {phase === "updated" ? (
              <motion.span
                key="updated-check"
                {...iconRecipe}
                className="col-start-1 row-start-1 inline-flex size-4 items-center justify-center"
              >
                <svg viewBox="0 0 24 24" fill="none" className="size-4">
                  <motion.path
                    d={CHECK_PATH}
                    stroke="currentColor"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={reduce ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={reduce ? { duration: 0.08 } : { ...EASE_OUT, duration: 0.24 }}
                  />
                </svg>
              </motion.span>
            ) : (
              <motion.span
                key="refresh-glyph"
                {...iconRecipe}
                className="col-start-1 row-start-1 inline-flex size-4 items-center justify-center"
              >
                <motion.svg
                  viewBox="0 0 24 24"
                  fill="none"
                  style={{ rotate }}
                  className="size-4 overflow-visible"
                >
                  <motion.path
                    d={RING_PATH}
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    initial={false}
                    animate={
                      reduce
                        ? { pathLength: 1 }
                        : isSpinning
                          ? { pathLength: [0.9, 0.3, 0.9] }
                          : { pathLength: 1 }
                    }
                    transition={
                      reduce
                        ? { duration: 0.08 }
                        : isSpinning
                          ? { duration: 1.1, repeat: Infinity, ease: "easeInOut" }
                          : { ...EASE_OUT, duration: 0.3 }
                    }
                  />
                  <motion.path
                    d={ARROW_HEAD_PATH}
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ transformOrigin: "12.5px 4.3px" }}
                    initial={false}
                    animate={
                      reduce
                        ? { opacity: 1, scale: 1 }
                        : isSpinning
                          ? { opacity: 0, scale: 0.4 }
                          : { opacity: 1, scale: 1 }
                    }
                    transition={
                      reduce
                        ? { duration: 0.08 }
                        : phase === "settling"
                          ? { ...EASE_OUT, duration: 0.24, delay: 0.3 }
                          : { ...EASE_OUT, duration: 0.16 }
                    }
                  />
                </motion.svg>
              </motion.span>
            )}
          </AnimatePresence>
        </span>

        {showLabel ? (
          <motion.span
            initial={false}
            animate={{ width: labelWidth ?? "auto" }}
            transition={reduce ? { duration: 0 } : SPRING_SWAP}
            className="relative inline-flex h-[1.25em] items-center justify-center overflow-hidden whitespace-nowrap"
          >
            <span ref={labelMeasureRef} aria-hidden="true" className="invisible whitespace-nowrap">
              {currentLabel}
            </span>
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={currentLabel}
                {...textRecipe}
                className="absolute inset-0 inline-flex items-center justify-center whitespace-nowrap"
              >
                {currentLabel}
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
