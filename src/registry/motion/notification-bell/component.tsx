"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { Bell } from "lucide-react";
import { cn } from "@/lib/cn";
import { EASE_OUT, SPRING_SNAPPY } from "@/lib/motion";

function RollingValue({ value, reduce }: { value: string; reduce: boolean }) {
  return (
    <span className="inline-grid overflow-hidden font-mono-num leading-none">
      <motion.span
        key={value}
        initial={reduce ? false : { y: "70%", opacity: 0 }}
        animate={{ y: "0%", opacity: 1 }}
        transition={reduce ? { duration: 0 } : EASE_OUT}
      >
        {value}
      </motion.span>
    </span>
  );
}

export interface NotificationBellProps {
  /** 未读条数。传入后由外部控制 */
  count?: number;
  /** 未受控时一开始的未读条数。默认 0 */
  defaultCount?: number;
  /** 未读数变化时调用。按下铃铛时传入 0 */
  onCountChange?: (count: number) => void;
  /** 超过这个数时角标显示「9+」。默认 9 */
  max?: number;
  /** 不可点 */
  disabled?: boolean;
  className?: string;
}

/**
 * 通知铃铛：未读增加时铃铛摆动、角标滚入数字，按下后清零。
 */
export function NotificationBell({
  count,
  defaultCount = 0,
  onCountChange,
  max = 9,
  disabled = false,
  className,
}: NotificationBellProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const controlled = count !== undefined;
  const [internal, setInternal] = React.useState(defaultCount);
  const current = Math.max(0, Math.round(controlled ? (count ?? 0) : internal));
  const [previous, setPrevious] = React.useState(current);
  const [ringId, setRingId] = React.useState(0);
  if (current !== previous) {
    setPrevious(current);
    if (current > previous) setRingId((n) => n + 1);
  }

  const shown = current > max ? `${max}+` : String(current);
  const name = current > 0 ? `通知，${current} 条未读` : "通知";

  const clear = () => {
    if (disabled || current === 0) return;
    if (!controlled) setInternal(0);
    onCountChange?.(0);
  };

  return (
    <motion.button
      type="button"
      data-state={current > 0 ? "unread" : "idle"}
      data-ring={ringId}
      disabled={disabled}
      aria-label={name}
      whileTap={reduce || disabled ? undefined : { scale: 0.975 }}
      onClick={clear}
      className={cn(
        "relative inline-flex size-10 items-center justify-center rounded-full border border-line bg-surface text-fg outline-none",
        "transition-[background-color,border-color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]",
        "hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/35",
        "disabled:cursor-not-allowed disabled:opacity-45",
        className
      )}
    >
      <motion.span
        key={ringId}
        aria-hidden="true"
        initial={{ rotate: 0 }}
        animate={{ rotate: reduce || ringId === 0 ? 0 : [0, 16, -12, 8, -3, 0] }}
        transition={reduce || ringId === 0 ? { duration: 0 } : { duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformOrigin: "50% 12%" }}
        className="inline-flex"
      >
        <Bell className="size-4" />
      </motion.span>
      <AnimatePresence>
        {current > 0 ? (
          <motion.span
            key="badge"
            initial={reduce ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
            transition={reduce ? { duration: 0 } : SPRING_SNAPPY}
            aria-hidden="true"
            className="absolute -top-1 -right-1 inline-flex h-4 min-w-4 items-center justify-center rounded-pill bg-danger px-1 text-[10px] text-accent-fg"
          >
            <RollingValue value={shown} reduce={reduce} />
          </motion.span>
        ) : null}
      </AnimatePresence>
    </motion.button>
  );
}
