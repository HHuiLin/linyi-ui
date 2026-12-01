"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";

const DEFAULT_CHARSET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=<>/";

export interface TextScrambleHandle {
  /** 手动触发一次解码 */
  scramble: () => void;
}

export interface TextScrambleProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  children: string;
  /** 触发方式：悬停、挂载时或手动（通过 ref 调用 scramble） */
  trigger?: "hover" | "mount" | "manual";
  /** 解码总时长（毫秒），默认 800 */
  duration?: number;
  /** 随机字符集 */
  characterSet?: string;
  /** 换字间隔（毫秒），默认 40 */
  speed?: number;
  onScrambleComplete?: () => void;
  ref?: React.Ref<TextScrambleHandle>;
}

/**
 * 字符解码：从左到右逐个落定，未落定的位置显示随机字符。
 * 每帧直接写 textContent，不经过 React 状态。
 */
export function TextScramble({
  children,
  trigger = "hover",
  duration = 800,
  characterSet = DEFAULT_CHARSET,
  speed = 40,
  onScrambleComplete,
  className,
  onPointerEnter,
  onFocus,
  ref,
  ...props
}: TextScrambleProps) {
  const textRef = React.useRef<HTMLSpanElement | null>(null);
  const frame = React.useRef<number | null>(null);
  const reduceMotion = useReducedMotion();
  const doneRef = React.useRef(onScrambleComplete);
  doneRef.current = onScrambleComplete;

  const stop = React.useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
  }, []);

  const scramble = React.useCallback(() => {
    const el = textRef.current;
    if (!el) return;
    stop();
    if (reduceMotion) {
      el.textContent = children;
      doneRef.current?.();
      return;
    }
    const chars = [...children];
    const start = performance.now();
    let lastSwap = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      if (now - lastSwap >= speed || progress === 1) {
        lastSwap = now;
        const settled = Math.floor(progress * chars.length);
        el.textContent = chars
          .map((ch, i) => {
            if (i < settled || /\s/.test(ch)) return ch;
            return characterSet[Math.floor(Math.random() * characterSet.length)];
          })
          .join("");
      }
      if (progress < 1) {
        frame.current = requestAnimationFrame(tick);
      } else {
        el.textContent = children;
        frame.current = null;
        doneRef.current?.();
      }
    };
    frame.current = requestAnimationFrame(tick);
  }, [characterSet, children, duration, reduceMotion, speed, stop]);

  React.useImperativeHandle(ref, () => ({ scramble }), [scramble]);

  React.useEffect(() => {
    if (trigger === "mount") scramble();
    return stop;
  }, [scramble, stop, trigger]);

  return (
    <span
      className={cn("relative inline-block whitespace-pre font-mono-num", className)}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (trigger === "hover" && frame.current === null) scramble();
      }}
      onFocus={(event) => {
        onFocus?.(event);
        if (trigger === "hover" && frame.current === null) scramble();
      }}
      {...props}
    >
      <span className="sr-only">{children}</span>
      {/* 占位保持宽度，避免随机字符宽度不同导致抖动 */}
      <span aria-hidden="true" className="invisible">
        {children}
      </span>
      <span ref={textRef} aria-hidden="true" className="absolute inset-0">
        {children}
      </span>
    </span>
  );
}
