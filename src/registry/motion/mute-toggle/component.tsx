"use client";

import * as React from "react";
import { motion, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";
import {
  EASE_EXIT,
  EASE_LEAVE,
  EASE_OUT,
  FADE_REDUCED_IN,
  FADE_REDUCED_OUT,
  PRESS_SCALE_SMALL,
  SPRING_SNAPPY,
} from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useTapGuard } from "@/lib/touch";

const SPEAKER_PATH = "M11 5.5 6.8 9H4a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1h2.8L11 18.5V5.5Z";
const INNER_WAVE_PATH = "M14.7 9.2a3.9 3.9 0 0 1 0 5.6";
const OUTER_WAVE_PATH = "M17.5 6.5a7.6 7.6 0 0 1 0 11";
const SLASH_PATH = "M3.5 3.5 20.5 20.5";

const SIZE_MAP = {
  sm: { btn: "size-control-sm", icon: "size-4" },
  md: { btn: "size-control-md", icon: "size-[18px]" },
  lg: { btn: "size-control-lg", icon: "size-5" },
} as const;

export type MuteToggleSize = keyof typeof SIZE_MAP;
export type MuteToggleVariant = "outline" | "ghost";
export type MuteToggleSlashTone = "muted" | "accent" | "danger";

export interface MuteToggleProps
  extends Omit<React.ComponentPropsWithRef<"button">, "children" | "onChange"> {
  /** 受控静音状态 */
  muted?: boolean;
  /** 非受控初始静音状态。默认 false */
  defaultMuted?: boolean;
  /** 静音状态切换回调 */
  onMutedChange?: (muted: boolean) => void;
  /** 按钮尺寸。默认 md */
  size?: MuteToggleSize;
  /** 外观变体：描边或幽灵。默认 outline */
  variant?: MuteToggleVariant;
  /** 静音时斜杠强调色。默认 muted */
  slashTone?: MuteToggleSlashTone;
  /** 按钮稳定读屏名称。默认「静音」 */
  label?: string;
  /** 开启交互音效。默认 true */
  sound?: boolean;
}

/**
 * 静音开关：静音时声波由外向内折叠并划下带缺口斜杠，恢复时声波由内向外弹出并伴随一道余波。
 */
export function MuteToggle({
  muted,
  defaultMuted = false,
  onMutedChange,
  size = "md",
  variant = "outline",
  slashTone = "muted",
  label = "静音",
  sound = true,
  disabled = false,
  className,
  onClick,
  ref,
  ...rest
}: MuteToggleProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const tapGuard = useTapGuard();
  const rawId = React.useId();
  const maskId = `mute-slash-mask-${rawId.replace(/:/g, "")}`;

  const [innerMuted, setInnerMuted] = React.useState(defaultMuted);
  const isMuted = muted ?? innerMuted;

  const [echoId, setEchoId] = React.useState(0);
  const [animSeq, setAnimSeq] = React.useState(0);
  const [announcement, setAnnouncement] = React.useState("");
  const prevMutedRef = React.useRef(isMuted);

  React.useEffect(() => {
    const prev = prevMutedRef.current;
    prevMutedRef.current = isMuted;
    if (prev === isMuted) return;
    setAnimSeq((n) => n + 1);
    if (!isMuted && !reduce) {
      setEchoId((n) => n + 1);
    }
  }, [isMuted, reduce]);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || disabled) return;
    const next = !isMuted;
    if (muted === undefined) setInnerMuted(next);
    onMutedChange?.(next);
    if (sound) {
      playSound("toggle", { on: !next });
    }
    setAnnouncement(next ? "已静音" : "已取消静音");
  };

  const slashColorClass =
    slashTone === "accent"
      ? "text-accent"
      : slashTone === "danger"
        ? "text-danger"
        : "text-fg-muted";

  const sizeTokens = SIZE_MAP[size];

  return (
    <span className="inline-flex items-center" {...tapGuard.handlers}>
      <motion.button
        ref={ref}
        type="button"
        data-slot="mute-toggle"
        data-state={isMuted ? "muted" : "unmuted"}
        data-size={size}
        data-variant={variant}
        disabled={disabled}
        aria-pressed={isMuted}
        aria-label={label}
        whileTap={reduce || disabled ? undefined : { scale: PRESS_SCALE_SMALL }}
        transition={SPRING_SNAPPY}
        onClick={handleClick}
        className={cn(
          "relative inline-flex shrink-0 touch-manipulation select-none items-center justify-center rounded-full outline-none transition-[background-color,border-color,color] duration-150",
          "focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
          "disabled:pointer-events-none disabled:opacity-45",
          sizeTokens.btn,
          variant === "outline"
            ? isMuted
              ? "border border-line bg-well text-fg-muted hover:bg-surface-hover hover:text-fg"
              : "border border-line bg-surface text-fg hover:bg-surface-hover"
            : isMuted
              ? "border border-transparent bg-transparent text-fg-muted hover:bg-surface-hover hover:text-fg"
              : "border border-transparent bg-transparent text-fg hover:bg-surface-hover",
          className
        )}
        {...(rest as React.ComponentProps<typeof motion.button>)}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          className={cn(sizeTokens.icon, "overflow-visible")}
        >
          <defs>
            <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
              <rect x="0" y="0" width="24" height="24" fill="white" />
              <motion.path
                d={SLASH_PATH}
                stroke="black"
                strokeWidth={4.4}
                strokeLinecap="round"
                initial={false}
                animate={
                  reduce
                    ? { pathLength: isMuted ? 1 : 0, opacity: isMuted ? 1 : 0 }
                    : { pathLength: isMuted ? 1 : 0, opacity: isMuted ? 1 : 0 }
                }
                transition={
                  reduce
                    ? isMuted
                      ? FADE_REDUCED_IN
                      : FADE_REDUCED_OUT
                    : isMuted
                      ? { ...EASE_OUT, duration: 0.22, delay: 0.12 }
                      : { ...EASE_LEAVE, duration: 0.16 }
                }
              />
            </mask>
          </defs>

          <g mask={`url(#${maskId})`}>
            {/* 扬声器主体：静音后坐，恢复鼓动 */}
            <motion.path
              key={reduce ? "speaker-reduced" : `speaker-${animSeq}`}
              d={SPEAKER_PATH}
              stroke="currentColor"
              strokeWidth={1.85}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}
              initial={false}
              animate={
                reduce || animSeq === 0
                  ? { x: 0, scale: 1 }
                  : isMuted
                    ? { x: [0, -1.5, 0], scale: 1 }
                    : { x: 0, scale: [1, 1.14, 1] }
              }
              transition={
                reduce
                  ? { duration: 0.01 }
                  : isMuted
                    ? { ...EASE_OUT, duration: 0.3 }
                    : { ...EASE_OUT, duration: 0.34, delay: 0.12 }
              }
            />

            {/* 内声波弧：静音后退，有声先弹 */}
            <motion.path
              d={INNER_WAVE_PATH}
              stroke="currentColor"
              strokeWidth={1.85}
              strokeLinecap="round"
              style={{ transformBox: "fill-box", transformOrigin: "0% 50%" }}
              initial={false}
              animate={
                reduce
                  ? { opacity: isMuted ? 0 : 1, scale: 1 }
                  : isMuted
                    ? { opacity: 0, scale: 0.3 }
                    : { opacity: 1, scale: 1 }
              }
              transition={
                reduce
                  ? isMuted
                    ? FADE_REDUCED_OUT
                    : FADE_REDUCED_IN
                  : isMuted
                    ? { ...EASE_EXIT, duration: 0.16, delay: 0.07 }
                    : { ...SPRING_SNAPPY, delay: 0.12 }
              }
            />

            {/* 外声波弧：静音先退，有声后弹 */}
            <motion.path
              d={OUTER_WAVE_PATH}
              stroke="currentColor"
              strokeWidth={1.85}
              strokeLinecap="round"
              style={{ transformBox: "fill-box", transformOrigin: "0% 50%" }}
              initial={false}
              animate={
                reduce
                  ? { opacity: isMuted ? 0 : 1, scale: 1 }
                  : isMuted
                    ? { opacity: 0, scale: 0.3 }
                    : { opacity: 1, scale: 1 }
              }
              transition={
                reduce
                  ? isMuted
                    ? FADE_REDUCED_OUT
                    : FADE_REDUCED_IN
                  : isMuted
                    ? { ...EASE_EXIT, duration: 0.16, delay: 0 }
                    : { ...SPRING_SNAPPY, delay: 0.19 }
              }
            />

            {/* 取消静音时荡出的一道余波 */}
            {!reduce && echoId > 0 && !isMuted ? (
              <motion.path
                key={echoId}
                d={OUTER_WAVE_PATH}
                stroke="currentColor"
                strokeWidth={1.4}
                strokeLinecap="round"
                style={{ transformBox: "fill-box", transformOrigin: "0% 50%" }}
                initial={{ opacity: 0, x: 0, scale: 1 }}
                animate={{ opacity: [0, 0.55, 0], x: 4, scale: 1.18 }}
                transition={{ ...EASE_OUT, duration: 0.6, delay: 0.18 }}
              />
            ) : null}
          </g>

          {/* 对角斜杠 */}
          <motion.path
            d={SLASH_PATH}
            stroke="currentColor"
            strokeWidth={1.9}
            strokeLinecap="round"
            className={slashColorClass}
            initial={false}
            animate={
              reduce
                ? { pathLength: 1, opacity: isMuted ? 1 : 0 }
                : { pathLength: isMuted ? 1 : 0, opacity: isMuted ? 1 : 0 }
            }
            transition={
              reduce
                ? isMuted
                  ? FADE_REDUCED_IN
                  : FADE_REDUCED_OUT
                : isMuted
                  ? { ...EASE_OUT, duration: 0.22, delay: 0.12 }
                  : { ...EASE_LEAVE, duration: 0.16 }
            }
          />
        </svg>
      </motion.button>
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </span>
  );
}
