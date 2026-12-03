"use client";

import * as React from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";
import {
  EASE_OUT,
  FADE_REDUCED_IN,
  FADE_REDUCED_OUT,
  SPRING_SNAPPY,
  SPRING_SWAP,
  swapTextRecipe,
} from "@/lib/motion";

export type MessageStatusValue = "sending" | "sent" | "delivered" | "read";

const DEFAULT_STATUS_LABELS: Record<MessageStatusValue, string> = {
  sending: "发送中",
  sent: "已发送",
  delivered: "已送达",
  read: "已读",
};

const CHECK_PATH = "M7.2 10.2 9.2 12.2 13 8.1";

export interface MessageStatusProps
  extends Omit<React.ComponentPropsWithRef<"span">, "children"> {
  /** 消息回执阶段。默认 sent */
  status?: MessageStatusValue;
  /** 是否在右侧展示状态文字。默认 false */
  showLabel?: boolean;
  /** 尺寸档位，对齐消息气泡元数据槽。默认 md */
  size?: "sm" | "md";
  /** 已读高亮色。默认 accent */
  readTone?: "accent" | "info";
  /** 双徽叠放时的隔断光晕底色（默认跟随 --bg-surface，可传气泡底色变量） */
  surfaceColor?: string;
  /** 覆盖各阶段中文文案 */
  labels?: Partial<Record<MessageStatusValue, string>>;
}

/**
 * 消息送达状态：以发送中进度环、已发送单圆勾、已送达叠层双徽与已读错峰轻弹表达对话回执。
 */
export function MessageStatus({
  status = "sent",
  showLabel = false,
  size = "md",
  readTone = "accent",
  surfaceColor,
  labels,
  className,
  style,
  ref,
  ...rest
}: MessageStatusProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const ringProgress = useMotionValue(status === "sending" ? 0.08 : 1);
  const [readPulseSeq, setReadPulseSeq] = React.useState(0);
  const prevStatusRef = React.useRef<MessageStatusValue>(status);

  const isSentOrLater = status !== "sending";
  const isDeliveredOrRead = status === "delivered" || status === "read";
  const isRead = status === "read";

  React.useEffect(() => {
    const prev = prevStatusRef.current;
    prevStatusRef.current = status;
    if (status === "read" && prev !== "read" && !reduce) {
      setReadPulseSeq((n) => n + 1);
    }
  }, [reduce, status]);

  React.useEffect(() => {
    if (reduce) {
      ringProgress.set(status === "sending" ? 0.65 : 1);
      return;
    }
    if (status === "sending") {
      ringProgress.set(0.05);
      const controls = animate(ringProgress, 0.85, { ...EASE_OUT, duration: 2.4 });
      return () => controls.stop();
    }
    const controls = animate(ringProgress, 1, { ...EASE_OUT, duration: 0.18 });
    return () => controls.stop();
  }, [reduce, ringProgress, status]);

  const resolvedLabel = labels?.[status] ?? DEFAULT_STATUS_LABELS[status];
  const textRecipe = swapTextRecipe(reduce);
  const readColorClass = readTone === "info" ? "text-info" : "text-accent";
  const haloColor = surfaceColor ?? "var(--bg-surface)";
  const stageClass = size === "sm" ? "h-[18px] w-[26px]" : "h-5 w-[30px]";

  return (
    <span
      ref={ref}
      data-slot="message-status"
      data-status={status}
      data-size={size}
      role={showLabel ? undefined : "img"}
      aria-label={showLabel ? undefined : resolvedLabel}
      style={
        {
          "--message-status-halo": haloColor,
          ...style,
        } as React.CSSProperties
      }
      className={cn(
        "inline-flex items-center gap-1.5 select-none leading-none",
        isRead ? readColorClass : "text-fg-muted",
        className
      )}
      {...rest}
    >
      <span
        aria-hidden="true"
        className={cn("relative inline-flex shrink-0 items-center justify-center", stageClass)}
      >
        <svg viewBox="0 0 30 20" fill="none" className="size-full overflow-visible">
          {/* 后徽：已送达时从中央展开到左侧，已读先着色轻弹 */}
          <motion.g
            style={{ transformOrigin: "10px 10px" }}
            initial={false}
            animate={
              reduce
                ? {
                    x: isDeliveredOrRead ? -4.5 : 0,
                    scale: 1,
                    opacity: isDeliveredOrRead ? 1 : 0,
                  }
                : isDeliveredOrRead
                  ? {
                      x: -4.5,
                      scale: isRead && readPulseSeq > 0 ? [1, 1.16, 1] : 1,
                      opacity: 1,
                    }
                  : {
                      x: 0,
                      scale: 0.6,
                      opacity: 0,
                    }
            }
            transition={
              reduce
                ? isDeliveredOrRead
                  ? FADE_REDUCED_IN
                  : FADE_REDUCED_OUT
                : isRead && readPulseSeq > 0
                  ? {
                      x: SPRING_SWAP,
                      opacity: { duration: 0.16 },
                      scale: { ...EASE_OUT, duration: 0.34, delay: 0 },
                    }
                  : SPRING_SWAP
            }
          >
            <g transform="translate(5, 0)">
              <circle cx="10" cy="10" r="6.8" fill="currentColor" className="transition-colors duration-200" />
              <path
                d={CHECK_PATH}
                stroke="var(--message-status-halo, var(--bg-surface))"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          </motion.g>

          {/* 前徽：发送中居中，已送达向右让位，已读滞后 100ms 跟弹 */}
          <motion.g
            style={{ transformOrigin: "15px 10px" }}
            initial={false}
            animate={
              reduce
                ? {
                    x: isDeliveredOrRead ? 4.5 : 0,
                    scale: 1,
                  }
                : {
                    x: isDeliveredOrRead ? 4.5 : 0,
                    scale: isRead && readPulseSeq > 0 ? [1, 1.16, 1] : 1,
                  }
            }
            transition={
              reduce
                ? FADE_REDUCED_IN
                : isRead && readPulseSeq > 0
                  ? {
                      x: SPRING_SWAP,
                      scale: { ...EASE_OUT, duration: 0.34, delay: 0.1 },
                    }
                  : SPRING_SWAP
            }
          >
            <g transform="translate(5, 0)">
              {/* 叠层页面色光晕描边，避免双徽重叠粘连 */}
              <circle
                cx="10"
                cy="10"
                r="7.4"
                fill="none"
                stroke="var(--message-status-halo, var(--bg-surface))"
                strokeWidth={2.2}
                opacity={isDeliveredOrRead ? 1 : 0}
              />

              {/* 发送中背景淡轨 */}
              <motion.circle
                cx="10"
                cy="10"
                r="6.2"
                stroke="currentColor"
                strokeOpacity={0.25}
                strokeWidth={1.6}
                initial={false}
                animate={{ opacity: status === "sending" ? 1 : 0 }}
                transition={reduce ? FADE_REDUCED_OUT : { duration: 0.16 }}
              />

              {/* 发送进度环 */}
              <motion.circle
                cx="10"
                cy="10"
                r="6.2"
                stroke="currentColor"
                strokeWidth={1.6}
                strokeLinecap="round"
                transform="rotate(-90 10 10)"
                style={{ pathLength: ringProgress }}
                initial={false}
                animate={{ opacity: isSentOrLater ? 0 : 1 }}
                transition={reduce ? FADE_REDUCED_OUT : { duration: 0.16, delay: isSentOrLater ? 0.14 : 0 }}
              />

              {/* 已发送及之后实心圆盘 */}
              <motion.circle
                cx="10"
                cy="10"
                r="6.8"
                fill="currentColor"
                className="transition-colors duration-200"
                style={{ transformOrigin: "10px 10px" }}
                initial={false}
                animate={
                  reduce
                    ? { opacity: isSentOrLater ? 1 : 0, scale: 1 }
                    : isSentOrLater
                      ? { opacity: 1, scale: 1 }
                      : { opacity: 0, scale: 0.4 }
                }
                transition={
                  reduce
                    ? isSentOrLater
                      ? FADE_REDUCED_IN
                      : FADE_REDUCED_OUT
                    : isSentOrLater
                      ? { ...SPRING_SNAPPY, delay: 0.14 }
                      : { duration: 0.12 }
                }
              />

              {/* 反色对勾 */}
              <motion.path
                d={CHECK_PATH}
                stroke="var(--message-status-halo, var(--bg-surface))"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={false}
                animate={
                  reduce
                    ? { pathLength: 1, opacity: isSentOrLater ? 1 : 0 }
                    : { pathLength: isSentOrLater ? 1 : 0, opacity: isSentOrLater ? 1 : 0 }
                }
                transition={
                  reduce
                    ? isSentOrLater
                      ? FADE_REDUCED_IN
                      : FADE_REDUCED_OUT
                    : isSentOrLater
                      ? { ...EASE_OUT, duration: 0.22, delay: 0.24 }
                      : { duration: 0.1 }
                }
              />
            </g>
          </motion.g>
        </svg>
      </span>

      {showLabel ? (
        <span className="relative inline-flex overflow-hidden text-[11px] font-medium">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span key={status} {...textRecipe} className="inline-block whitespace-nowrap">
              {resolvedLabel}
            </motion.span>
          </AnimatePresence>
        </span>
      ) : null}
    </span>
  );
}
