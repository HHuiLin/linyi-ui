"use client";

import * as React from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";
import {
  EASE_LEAVE,
  EASE_OUT,
  FADE_REDUCED_IN,
  FADE_REDUCED_OUT,
  SPRING_SWAP,
} from "@/lib/motion";

export type StatusIconState = "idle" | "syncing" | "success" | "warning" | "error";

const SYNC_TARGET_VELOCITY = 420; // 度/秒
const SYNC_ACCEL_MS = 400;
const COAST_DURATION_MS = 420;
const ARC_CLOSE_DURATION_S = 0.5;
const ARC_BREATHE_DURATION_S = 1.4;
const ARC_MIN = 0.16;
const ARC_MAX = 0.62;
const DISK_DELAY_S = 0.1;
const SYMBOL_DELAY_S = 0.18;
const SYMBOL_DURATION_S = 0.24;

const DEFAULT_LABELS: Record<StatusIconState, string> = {
  idle: "空闲",
  syncing: "同步中",
  success: "已完成",
  warning: "需要注意",
  error: "失败",
};

const STATE_TONE_CLASS: Record<StatusIconState, string> = {
  idle: "text-fg-muted",
  syncing: "text-fg",
  success: "text-success",
  warning: "text-warning",
  error: "text-danger",
};

export interface StatusIconProps extends Omit<React.ComponentPropsWithRef<"span">, "children"> {
  /** 当前状态：空闲、同步中、成功、警告或错误。默认 idle */
  status?: StatusIconState;
  /** 图标边长（像素）。默认 20 */
  size?: number;
  /** 是否纯装饰（旁有可见文字时设为 true 以隐藏读屏）。默认 false */
  decorative?: boolean;
  /** 覆盖当前状态的无障碍名称 */
  label?: string;
  /** 按五态批量覆盖默认中文读屏文案 */
  labels?: Partial<Record<StatusIconState, string>>;
  /** 作为独立提示使用时开启礼貌状态播报。默认 false */
  live?: boolean;
}

/**
 * 状态图标：单一圆形图标在空闲、同步、成功、警告与错误五态间按真实角速度惯性滑行收环并画出符号。
 */
export function StatusIcon({
  status = "idle",
  size = 20,
  decorative = false,
  label,
  labels,
  live = false,
  className,
  style,
  ref,
  ...rest
}: StatusIconProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const angle = useMotionValue(0);
  const arcLength = useMotionValue(status === "syncing" ? 0.45 : status === "idle" ? 0 : 1);

  const velocityRef = React.useRef(0);
  const sessionRef = React.useRef(0);
  const rafRef = React.useRef<number | null>(null);
  const arcAnimRef = React.useRef<ReturnType<typeof animate> | null>(null);

  const isTerminal = status === "success" || status === "warning" || status === "error";

  React.useEffect(() => {
    const session = ++sessionRef.current;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    arcAnimRef.current?.stop();
    arcAnimRef.current = null;

    if (reduce) {
      velocityRef.current = 0;
      angle.set(0);
      arcLength.set(status === "syncing" ? 0.55 : isTerminal ? 1 : 0);
      return;
    }

    if (status === "syncing") {
      const startVelocity = velocityRef.current;
      const startTime = performance.now();
      let lastTime = startTime;

      const tick = (now: number) => {
        if (sessionRef.current !== session) return;
        const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
        lastTime = now;

        const elapsed = now - startTime;
        const p = Math.min(1, elapsed / SYNC_ACCEL_MS);
        const eased = 1 - Math.pow(1 - p, 3);
        const v = startVelocity + (SYNC_TARGET_VELOCITY - startVelocity) * eased;
        velocityRef.current = v;
        angle.set((angle.get() + v * dt) % 360000);

        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);

      // 先将弧段收到起点，再进入往复呼吸
      const pull = animate(arcLength, ARC_MIN, { ...EASE_OUT, duration: 0.24 });
      arcAnimRef.current = pull;
      pull.then(() => {
        if (sessionRef.current !== session) return;
        arcAnimRef.current = animate(arcLength, [ARC_MIN, ARC_MAX, ARC_MIN], {
          duration: ARC_BREATHE_DURATION_S,
          repeat: Infinity,
          ease: "easeInOut",
        });
      });

      return () => {
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        arcAnimRef.current?.stop();
        arcAnimRef.current = null;
      };
    }

    // 结算态或回到空闲：按当前真实角速度二次缓出滑行至静止
    const startVelocity = velocityRef.current;
    if (Math.abs(startVelocity) > 1) {
      const startTime = performance.now();
      let lastTime = startTime;

      const coast = (now: number) => {
        if (sessionRef.current !== session) return;
        const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
        lastTime = now;

        const p = Math.min(1, (now - startTime) / COAST_DURATION_MS);
        const factor = Math.pow(1 - p, 2);
        const v = startVelocity * factor;
        velocityRef.current = v;
        angle.set((angle.get() + v * dt) % 360000);

        if (p < 1) {
          rafRef.current = requestAnimationFrame(coast);
        } else {
          velocityRef.current = 0;
          rafRef.current = null;
        }
      };
      rafRef.current = requestAnimationFrame(coast);
    } else {
      velocityRef.current = 0;
    }

    if (isTerminal) {
      arcAnimRef.current = animate(arcLength, 1, {
        ...EASE_OUT,
        duration: ARC_CLOSE_DURATION_S,
      });
    } else {
      arcAnimRef.current = animate(arcLength, 0, {
        ...EASE_LEAVE,
        duration: 0.22,
      });
    }

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      arcAnimRef.current?.stop();
      arcAnimRef.current = null;
    };
  }, [angle, arcLength, isTerminal, reduce, status]);

  const resolvedLabel = label ?? labels?.[status] ?? DEFAULT_LABELS[status];
  const toneClass = STATE_TONE_CLASS[status];

  return (
    <span
      ref={ref}
      data-slot="status-icon"
      data-status={status}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : resolvedLabel}
      aria-hidden={decorative ? true : undefined}
      style={{ width: size, height: size, ...style }}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center transition-colors duration-200",
        toneClass,
        className
      )}
      {...rest}
    >
      {/* 底层：绕几何中心独立整幅旋转的进度弧 SVG */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        style={{ rotate: angle }}
        initial={false}
        animate={{ opacity: status === "idle" ? 0 : 1 }}
        transition={reduce ? FADE_REDUCED_IN : { ...EASE_LEAVE, duration: 0.16 }}
        className="absolute inset-0 size-full"
      >
        <motion.circle
          cx="12"
          cy="12"
          r="9"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          style={{ pathLength: arcLength }}
          transform="rotate(-90 12 12)"
        />
      </motion.svg>

      {/* 顶层：空闲淡环、结算实心圆盘与反色符号 */}
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="relative size-full">
        {/* 空闲淡环 */}
        <motion.circle
          cx="12"
          cy="12"
          r="9"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeOpacity={0.42}
          initial={false}
          animate={{
            opacity: status === "idle" ? 1 : 0,
            scale: reduce ? 1 : status === "idle" ? 1 : 0.92,
          }}
          style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}
          transition={
            reduce
              ? status === "idle"
                ? FADE_REDUCED_IN
                : FADE_REDUCED_OUT
              : status === "idle"
                ? { ...EASE_OUT, duration: 0.2 }
                : { ...EASE_LEAVE, duration: 0.14 }
          }
        />

        {/* 结算实心圆盘 + 反色符号 */}
        <AnimatePresence mode="wait">
          {isTerminal ? (
            <motion.g
              key={status}
              style={{ transformOrigin: "12px 12px" }}
              initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
              animate={
                reduce
                  ? { opacity: 1, transition: FADE_REDUCED_IN }
                  : {
                      opacity: 1,
                      scale: 1,
                      transition: { ...SPRING_SWAP, delay: DISK_DELAY_S },
                    }
              }
              exit={
                reduce
                  ? { opacity: 0, transition: FADE_REDUCED_OUT }
                  : {
                      opacity: 0,
                      scale: 0.72,
                      transition: { ...EASE_LEAVE, duration: 0.14 },
                    }
              }
            >
              <circle cx="12" cy="12" r="9.8" fill="currentColor" />

              {status === "success" ? (
                <motion.path
                  d="M7.8 12.2 10.6 15l5.6-5.8"
                  stroke="var(--bg-surface)"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={reduce ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
                  animate={
                    reduce
                      ? { pathLength: 1, opacity: 1 }
                      : { pathLength: 1, opacity: 1 }
                  }
                  transition={
                    reduce
                      ? FADE_REDUCED_IN
                      : { ...EASE_OUT, duration: SYMBOL_DURATION_S, delay: SYMBOL_DELAY_S }
                  }
                />
              ) : null}

              {status === "warning" ? (
                <>
                  <motion.path
                    d="M12 7.4v5.1"
                    stroke="var(--bg-surface)"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    initial={reduce ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={
                      reduce
                        ? FADE_REDUCED_IN
                        : { ...EASE_OUT, duration: 0.18, delay: SYMBOL_DELAY_S }
                    }
                  />
                  <motion.circle
                    cx="12"
                    cy="16.1"
                    r="1.15"
                    fill="var(--bg-surface)"
                    initial={reduce ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    style={{ transformOrigin: "12px 16.1px" }}
                    transition={
                      reduce
                        ? FADE_REDUCED_IN
                        : { ...SPRING_SWAP, delay: SYMBOL_DELAY_S + 0.1 }
                    }
                  />
                </>
              ) : null}

              {status === "error" ? (
                <>
                  <motion.path
                    d="M8.7 8.7 15.3 15.3"
                    stroke="var(--bg-surface)"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    initial={reduce ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={
                      reduce
                        ? FADE_REDUCED_IN
                        : { ...EASE_OUT, duration: 0.18, delay: SYMBOL_DELAY_S }
                    }
                  />
                  <motion.path
                    d="M15.3 8.7 8.7 15.3"
                    stroke="var(--bg-surface)"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    initial={reduce ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={
                      reduce
                        ? FADE_REDUCED_IN
                        : { ...EASE_OUT, duration: 0.18, delay: SYMBOL_DELAY_S + 0.08 }
                    }
                  />
                </>
              ) : null}
            </motion.g>
          ) : null}
        </AnimatePresence>
      </svg>

      {live ? (
        <span role="status" aria-live="polite" className="sr-only">
          {resolvedLabel}
        </span>
      ) : null}
    </span>
  );
}
