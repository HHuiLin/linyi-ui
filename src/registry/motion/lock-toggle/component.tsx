"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";
import {
  EASE_OUT,
  FADE_REDUCED_IN,
  FADE_REDUCED_OUT,
  PRESS_SCALE_SMALL,
  SPRING_SNAPPY,
  SPRING_SWAP,
  swapTextRecipe,
} from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useTapGuard } from "@/lib/touch";

const SHACKLE_PATH = "M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v5.5";

export interface LockToggleProps
  extends Omit<React.ComponentPropsWithRef<"button">, "children" | "onChange" | "onBeforeToggle"> {
  /** 受控锁定状态 */
  locked?: boolean;
  /** 非受控初始锁定状态。默认 true */
  defaultLocked?: boolean;
  /** 锁定状态切换回调 */
  onLockedChange?: (locked: boolean) => void;
  /** 切换前校验回调，返回 false 或拒绝 Promise 时阻止切换 */
  onBeforeToggle?: (nextLocked: boolean) => boolean | Promise<boolean>;
  /** 是否显示右侧状态文字。默认 true */
  showLabel?: boolean;
  /** 已锁定文案。默认「已锁定」 */
  lockedLabel?: string;
  /** 未锁定文案。默认「未锁定」 */
  unlockedLabel?: string;
  /** 按钮稳定读屏名称。默认「锁定」 */
  label?: string;
  /** 尺寸。默认 md */
  size?: "sm" | "md";
  /** 开启交互音效。默认 true */
  sound?: boolean;
}

/**
 * 锁定开关：上锁时锁梁合回下压并带动锁体轻顿、填实与钥匙孔拧转，解锁时反向弹起摆开。
 */
export function LockToggle({
  locked,
  defaultLocked = true,
  onLockedChange,
  onBeforeToggle,
  showLabel = true,
  lockedLabel = "已锁定",
  unlockedLabel = "未锁定",
  label = "锁定",
  size = "md",
  sound = true,
  disabled = false,
  className,
  onClick,
  ref,
  ...rest
}: LockToggleProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const tapGuard = useTapGuard();
  const rawId = React.useId();
  const maskId = `lock-keyhole-mask-${rawId.replace(/:/g, "")}`;

  const [innerLocked, setInnerLocked] = React.useState(defaultLocked);
  const isLocked = locked ?? innerLocked;

  const [pending, setPending] = React.useState(false);
  const [animSeq, setAnimSeq] = React.useState(0);
  const [announcement, setAnnouncement] = React.useState("");
  const prevLockedRef = React.useRef(isLocked);
  const mountedRef = React.useRef(true);

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  React.useEffect(() => {
    const prev = prevLockedRef.current;
    prevLockedRef.current = isLocked;
    if (prev === isLocked) return;
    setAnimSeq((n) => n + 1);
  }, [isLocked]);

  const handleClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || disabled || pending) return;
    const next = !isLocked;

    if (onBeforeToggle) {
      setPending(true);
      try {
        const allowed = await onBeforeToggle(next);
        if (!mountedRef.current) return;
        setPending(false);
        if (!allowed) {
          setAnnouncement("无法切换锁定状态");
          return;
        }
      } catch {
        if (!mountedRef.current) return;
        setPending(false);
        setAnnouncement("无法切换锁定状态");
        return;
      }
    }

    if (locked === undefined) setInnerLocked(next);
    onLockedChange?.(next);
    if (sound) {
      if (next) {
        playSound("stamp");
      } else {
        playSound("tap", { pitch: 1.2 });
      }
    }
    setAnnouncement(next ? "已锁定" : "已解锁");
  };

  const textRecipe = swapTextRecipe(reduce);
  const didAnimate = !reduce && animSeq > 0;

  return (
    <span className="inline-flex items-center" {...tapGuard.handlers}>
      <motion.button
        ref={ref}
        type="button"
        data-slot="lock-toggle"
        data-state={isLocked ? "locked" : "unlocked"}
        data-size={size}
        disabled={disabled || pending}
        aria-pressed={isLocked}
        aria-busy={pending || undefined}
        aria-label={label}
        whileTap={reduce || disabled || pending ? undefined : { scale: PRESS_SCALE_SMALL }}
        transition={SPRING_SNAPPY}
        onClick={handleClick}
        className={cn(
          "relative inline-flex shrink-0 touch-manipulation select-none items-center justify-center rounded-pill border font-medium outline-none transition-[background-color,border-color,color] duration-150",
          "focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
          "disabled:pointer-events-none disabled:opacity-45",
          size === "sm"
            ? showLabel
              ? "h-control-sm gap-1.5 px-3 text-xs"
              : "size-control-sm p-0 text-xs"
            : showLabel
              ? "h-control-md gap-2 px-3.5 text-xs"
              : "size-control-md p-0 text-xs",
          isLocked
            ? "border-accent-border bg-accent-soft text-accent"
            : "border-line bg-surface text-fg-muted hover:bg-surface-hover hover:text-fg",
          className
        )}
        {...(rest as React.ComponentProps<typeof motion.button>)}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          className="size-4 shrink-0 overflow-visible"
        >
          <defs>
            <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
              <rect x="0" y="0" width="24" height="24" fill="white" />
              {/* 钥匙孔镂空层：上锁顺时针拧转，解锁逆时针反转 */}
              <motion.g
                key={reduce ? "kh-mask-reduced" : `kh-mask-${animSeq}`}
                style={{ transformOrigin: "12px 14.8px" }}
                initial={false}
                animate={
                  didAnimate
                    ? isLocked
                      ? { rotate: [0, 90, 0] }
                      : { rotate: [0, -90, 0] }
                    : { rotate: 0 }
                }
                transition={
                  didAnimate
                    ? isLocked
                      ? { ...EASE_OUT, duration: 0.34, delay: 0.24 }
                      : { ...EASE_OUT, duration: 0.26 }
                    : { duration: 0.01 }
                }
              >
                <circle cx="12" cy="14.8" r="1.45" fill="black" />
                <path
                  d="M12 15.8V18.3"
                  stroke="black"
                  strokeWidth={1.7}
                  strokeLinecap="round"
                />
              </motion.g>
            </mask>
          </defs>

          {/* 锁梁：绕右下支点旋转起落 */}
          <motion.g
            key={reduce ? "shackle-reduced" : `shackle-${animSeq}`}
            style={{ transformOrigin: "15.5px 10.5px" }}
            initial={false}
            animate={
              reduce
                ? isLocked
                  ? { rotate: 0, y: 0 }
                  : { rotate: 34, y: -2.6 }
                : didAnimate
                  ? isLocked
                    ? { rotate: [34, 0, 0, 0], y: [-2.6, -2.6, 1, 0] }
                    : { rotate: [0, 0, 34], y: [0, 0.75, -2.6] }
                  : isLocked
                    ? { rotate: 0, y: 0 }
                    : { rotate: 34, y: -2.6 }
            }
            transition={
              reduce
                ? { duration: 0.01 }
                : didAnimate
                  ? isLocked
                    ? { ...EASE_OUT, duration: 0.5, times: [0, 0.42, 0.76, 1] }
                    : { ...EASE_OUT, duration: 0.46, times: [0, 0.24, 1] }
                  : { duration: 0.01 }
            }
          >
            <path
              d={SHACKLE_PATH}
              stroke="currentColor"
              strokeWidth={1.85}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </motion.g>

          {/* 锁体：落位瞬间轻顿回弹 */}
          <motion.g
            key={reduce ? "body-reduced" : `body-${animSeq}`}
            initial={false}
            animate={
              didAnimate && isLocked
                ? { y: [0, 0, 0.75, 0] }
                : { y: 0 }
            }
            transition={
              didAnimate && isLocked
                ? { ...EASE_OUT, duration: 0.5, times: [0, 0.58, 0.78, 1] }
                : { duration: 0.01 }
            }
          >
            {/* 遮住锁梁长脚的底面 */}
            <rect
              x="4.5"
              y="10.5"
              width="15"
              height="10.2"
              rx="2.6"
              fill="var(--bg-surface)"
            />

            {/* 锁体实心填色层（带镂空钥匙孔遮罩） */}
            <motion.rect
              x="4.5"
              y="10.5"
              width="15"
              height="10.2"
              rx="2.6"
              fill="currentColor"
              mask={`url(#${maskId})`}
              initial={false}
              animate={{ opacity: isLocked ? 1 : 0 }}
              transition={
                reduce
                  ? isLocked
                    ? FADE_REDUCED_IN
                    : FADE_REDUCED_OUT
                  : isLocked
                    ? { ...EASE_OUT, duration: 0.24, delay: didAnimate ? 0.18 : 0 }
                    : { ...EASE_OUT, duration: 0.18 }
              }
            />

            {/* 锁体描边外框 */}
            <rect
              x="4.5"
              y="10.5"
              width="15"
              height="10.2"
              rx="2.6"
              stroke="currentColor"
              strokeWidth={1.85}
              fill="none"
            />

            {/* 未锁定态钥匙孔描边 */}
            <motion.g
              initial={false}
              animate={{ opacity: isLocked ? 0 : 1 }}
              transition={
                reduce
                  ? isLocked
                    ? FADE_REDUCED_OUT
                    : FADE_REDUCED_IN
                  : { ...EASE_OUT, duration: 0.18 }
              }
            >
              <circle cx="12" cy="14.8" r="1.15" fill="currentColor" />
              <path
                d="M12 15.8V17.9"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinecap="round"
              />
            </motion.g>
          </motion.g>
        </svg>

        {showLabel ? (
          <motion.span
            aria-hidden="true"
            layout={!reduce}
            transition={SPRING_SWAP}
            className="relative inline-flex items-center overflow-hidden leading-none"
          >
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={isLocked ? "locked" : "unlocked"}
                {...textRecipe}
                className="inline-block whitespace-nowrap"
              >
                {isLocked ? lockedLabel : unlockedLabel}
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
