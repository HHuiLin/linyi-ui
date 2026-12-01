"use client";

import * as React from "react";
import { Check, Mic, Send, Trash2 } from "lucide-react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";
import { SPRING_SNAPPY } from "@/lib/motion";

const BARS = 14;

function formatClock(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export interface VoiceNoteProps {
  /** 当前音量，0 到 1。不传时波形自己轻轻起伏 */
  level?: number;
  /** 开始录音时调用。组件不会自己打开麦克风 */
  onRecordStart?: () => void;
  /** 丢掉录音时调用，包括按下 Escape */
  onDiscard?: () => void;
  /** 发出去时调用，参数是录音时长，单位毫秒 */
  onSend?: (durationMs: number) => void;
  /** 最长录音秒数，到了就自动发出去 */
  maxDuration?: number;
  /** 不能开始录音 */
  disabled?: boolean;
  className?: string;
}

/**
 * 语音条：麦克风圆钮张开成录音条。录音由外部开始，这里只负责形状和按钮。
 */
export function VoiceNote({
  level,
  onRecordStart,
  onDiscard,
  onSend,
  maxDuration,
  disabled = false,
  className,
}: VoiceNoteProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const [phase, setPhase] = React.useState<"idle" | "recording" | "sent">("idle");
  const [elapsed, setElapsed] = React.useState(0);
  const startedAt = React.useRef(0);
  const phaseRef = React.useRef(phase);
  const micRef = React.useRef<HTMLButtonElement>(null);
  const sendRef = React.useRef<HTMLButtonElement>(null);
  const resetTimer = React.useRef<number | null>(null);
  const onStartRef = React.useRef(onRecordStart);
  const onDiscardRef = React.useRef(onDiscard);
  const onSendRef = React.useRef(onSend);
  phaseRef.current = phase;
  onStartRef.current = onRecordStart;
  onDiscardRef.current = onDiscard;
  onSendRef.current = onSend;

  React.useEffect(
    () => () => {
      if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
    },
    []
  );

  const showSent = React.useCallback(() => {
    phaseRef.current = "sent";
    setPhase("sent");
    if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => {
      phaseRef.current = "idle";
      setPhase("idle");
      micRef.current?.focus();
    }, 700);
  }, []);

  const send = React.useCallback(() => {
    if (phaseRef.current !== "recording") return;
    const duration = Date.now() - startedAt.current;
    onSendRef.current?.(duration);
    showSent();
  }, [showSent]);

  const discard = React.useCallback(() => {
    if (phaseRef.current !== "recording") return;
    phaseRef.current = "idle";
    setPhase("idle");
    onDiscardRef.current?.();
    requestAnimationFrame(() => micRef.current?.focus());
  }, []);

  React.useEffect(() => {
    if (phase !== "recording") return;
    const timer = window.setInterval(() => {
      const ms = Date.now() - startedAt.current;
      const shown = Math.floor(ms / 1000) * 1000;
      setElapsed((prev) => (prev === shown ? prev : shown));
      if (maxDuration && maxDuration > 0 && ms >= maxDuration * 1000) send();
    }, 200);
    return () => window.clearInterval(timer);
  }, [phase, maxDuration, send]);

  const start = () => {
    if (disabled || phaseRef.current !== "idle") return;
    startedAt.current = Date.now();
    setElapsed(0);
    phaseRef.current = "recording";
    setPhase("recording");
    onStartRef.current?.();
    requestAnimationFrame(() => sendRef.current?.focus());
  };

  const clamped = level === undefined ? undefined : Math.min(1, Math.max(0, level));

  return (
    <div
      data-state={phase}
      className={cn("relative flex h-10 w-full items-center justify-center", className)}
      onKeyDown={(event) => {
        if (event.key === "Escape" && phase === "recording") {
          event.preventDefault();
          discard();
        }
      }}
    >
      <span role="status" className="sr-only">
        {phase === "recording" ? "正在录音" : phase === "sent" ? "语音已发送" : ""}
      </span>
      <motion.button
        ref={micRef}
        type="button"
        aria-label={phase === "sent" ? "语音已发送" : "开始录音"}
        aria-hidden={phase === "recording" || undefined}
        tabIndex={phase === "recording" ? -1 : 0}
        disabled={disabled}
        onClick={start}
        animate={{ opacity: phase === "recording" ? 0 : 1 }}
        transition={{ duration: 0 }}
        className={cn(
          "inline-flex size-10 items-center justify-center rounded-full border border-line bg-surface text-fg-secondary outline-none",
          "transition-[background-color,color,border-color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]",
          "hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35",
          "disabled:cursor-not-allowed disabled:opacity-45",
          phase === "recording" && "pointer-events-none",
          phase === "sent" && "border-success-border text-success"
        )}
      >
        {phase === "sent" ? <Check className="size-4" aria-hidden="true" /> : <Mic className="size-4" aria-hidden="true" />}
      </motion.button>

      <AnimatePresence>
        {phase === "recording" ? (
          <motion.div
            key="bar"
            role="group"
            aria-label="正在录音"
            initial={reduce ? { opacity: 0 } : { scaleX: 0.08, opacity: 1 }}
            animate={{ opacity: 1, scaleX: 1 }}
            exit={reduce ? { opacity: 0 } : { scaleX: 0.08, opacity: 0 }}
            transition={reduce ? { duration: 0.15 } : SPRING_SNAPPY}
            style={{ transformOrigin: "center" }}
            className="absolute inset-x-0 flex h-10 items-center gap-2 rounded-pill border border-line bg-surface px-1.5"
          >
            <button
              type="button"
              aria-label="丢弃录音"
              onClick={discard}
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-fg-secondary outline-none hover:bg-well hover:text-fg focus-visible:ring-2 focus-visible:ring-accent/35"
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </button>
            <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-danger animate-pulse motion-reduce:animate-none" />
            <span aria-hidden="true" className="w-9 shrink-0 font-mono-num text-xs text-fg">
              {formatClock(elapsed)}
            </span>
            <span aria-hidden="true" className="flex h-5 min-w-0 flex-1 items-center justify-center gap-[3px]">
              {Array.from({ length: BARS }, (_, index) => {
                const scale =
                  clamped === undefined ? undefined : 0.28 + clamped * (0.35 + ((index * 17) % 5) * 0.12);
                return (
                  <motion.span
                    key={index}
                    className="w-[2px] origin-center rounded-pill bg-fg-secondary"
                    style={{ height: 16 }}
                    animate={
                      reduce
                        ? { scaleY: scale ?? 0.45 }
                        : clamped === undefined
                          ? { scaleY: [0.35, 0.9, 0.35] }
                          : { scaleY: scale }
                    }
                    transition={
                      reduce || clamped !== undefined
                        ? { duration: reduce ? 0 : 0.12 }
                        : { duration: 0.8, repeat: Infinity, delay: (index % 7) * 0.06, ease: "easeInOut" }
                    }
                  />
                );
              })}
            </span>
            <button
              ref={sendRef}
              type="button"
              aria-label="发送语音"
              onClick={send}
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-accent-fg outline-none hover:bg-accent-hover focus-visible:ring-2 focus-visible:ring-accent/35"
            >
              <Send className="size-3.5" aria-hidden="true" />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
