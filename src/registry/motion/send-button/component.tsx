"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { Send } from "lucide-react";
import { cn } from "@/lib/cn";
import { EASE_EXIT, SPRING_SWAP } from "@/lib/motion";

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function DrawnCheck({ draw }: { draw: boolean }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-4">
      <path
        d="M3.2 8.3 6.5 11.5 12.8 4.7"
        pathLength={1}
        className={draw ? "ui-check-draw" : undefined}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export interface SendButtonProps {
  /** 执行发送。返回 Promise 时，结束前保持发送中；抛出则回到待发送 */
  onSend?: () => void | Promise<void>;
  /** 对勾停留多久再让纸飞机回来，单位毫秒。默认 720 */
  holdMs?: number;
  /** 待发送时的名字。默认「发送」 */
  sendLabel?: string;
  /** 发送中的名字。默认「正在发送」 */
  sendingLabel?: string;
  /** 完成后的名字。默认「已发送」 */
  sentLabel?: string;
  /** 不可点 */
  disabled?: boolean;
  className?: string;
}

/**
 * 发送按钮：纸飞机飞出，发送结束后画出对勾，再飞回原位，可以再点一次。
 */
export function SendButton({
  onSend,
  holdMs = 720,
  sendLabel = "发送",
  sendingLabel = "正在发送",
  sentLabel = "已发送",
  disabled = false,
  className,
}: SendButtonProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const [phase, setPhase] = React.useState<"idle" | "sending" | "sent">("idle");
  const [note, setNote] = React.useState("");
  const [play, setPlay] = React.useState(0);
  const lock = React.useRef(false);
  const generation = React.useRef(0);
  const timer = React.useRef<number | null>(null);
  const mounted = React.useRef(true);

  React.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  const label = phase === "sending" ? sendingLabel : phase === "sent" ? sentLabel : sendLabel;
  const settle = reduce ? { duration: 0 } : SPRING_SWAP;
  const leave = reduce ? { duration: 0 } : EASE_EXIT;

  const handleClick = async () => {
    if (disabled || lock.current) return;
    lock.current = true;
    if (timer.current !== null) window.clearTimeout(timer.current);
    const ticket = ++generation.current;
    setPhase("sending");
    setNote(sendingLabel);
    const started = performance.now();
    try {
      await onSend?.();
      const remain = 180 - (performance.now() - started);
      if (remain > 0) await wait(remain);
      if (!mounted.current || generation.current !== ticket) return;
      setPlay((n) => n + 1);
      setPhase("sent");
      setNote(sentLabel);
      lock.current = false;
      timer.current = window.setTimeout(() => {
        if (!mounted.current || generation.current !== ticket) return;
        setPhase("idle");
      }, holdMs);
    } catch {
      if (!mounted.current || generation.current !== ticket) return;
      lock.current = false;
      setPhase("idle");
      setNote("没有发出去");
    }
  };

  return (
    <>
      <motion.button
        type="button"
        data-state={phase}
        disabled={disabled || phase === "sending"}
        aria-busy={phase === "sending" || undefined}
        aria-label={label}
        whileTap={reduce || disabled || phase === "sending" ? undefined : { scale: 0.975 }}
        onClick={handleClick}
        className={cn(
          "inline-flex size-10 items-center justify-center rounded-full border border-line bg-surface text-fg outline-none",
          "transition-[background-color,border-color,color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]",
          "hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/35",
          "disabled:cursor-not-allowed disabled:opacity-45",
          phase === "sent" && "border-success-border text-success",
          className
        )}
      >
        <span className="relative grid size-4 place-items-center overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            {phase === "idle" ? (
              <motion.span
                key={`plane-${play}`}
                initial={reduce || play === 0 ? false : { y: 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1, rotate: 0 }}
                exit={reduce ? { opacity: 0 } : { y: -16, opacity: 0, rotate: -16 }}
                transition={play === 0 ? leave : settle}
              >
                <Send className="size-4" aria-hidden="true" />
              </motion.span>
            ) : null}
            {phase === "sending" ? (
              <motion.span
                key="dots"
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={settle}
                className="flex items-center gap-1"
                aria-hidden="true"
              >
                {[0, 1, 2].map((dot) => (
                  <span
                    key={dot}
                    className="size-1 rounded-full bg-current animate-bounce motion-reduce:animate-none"
                    style={{ animationDelay: `${dot * 80}ms` }}
                  />
                ))}
              </motion.span>
            ) : null}
            {phase === "sent" ? (
              <motion.span
                key={`ok-${play}`}
                initial={reduce ? false : { opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={settle}
              >
                <DrawnCheck draw={!reduce} />
              </motion.span>
            ) : null}
          </AnimatePresence>
        </span>
      </motion.button>
      <span role="status" className="sr-only">
        {note}
      </span>
    </>
  );
}
