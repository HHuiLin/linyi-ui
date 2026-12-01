"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, Brain, Check, ChevronDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { EASE_EXIT, EASE_OUT } from "@/lib/motion";

export type ThoughtStatus = "idle" | "streaming" | "done" | "error";

export interface ThoughtStep {
  id: string;
  title: string;
  detail?: React.ReactNode;
  status?: "pending" | "active" | "done" | "error";
}

export interface ChainOfThoughtProps extends Omit<React.ComponentPropsWithRef<"div">, "children"> {
  status?: ThoughtStatus;
  steps: ThoughtStep[];
  /** 流式中显示在标题旁的一句摘要，例如当前步骤 */
  summary?: string;
  /** 思考开始的时间戳（毫秒），用于实时计时；不传则从进入流式状态时开始计 */
  startedAt?: number;
  /** 总耗时（毫秒），完成后显示 */
  durationMs?: number;
  /** 受控展开状态 */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 完成后自动收起，默认开启 */
  autoCollapse?: boolean;
  errorText?: string;
}

const fmtSeconds = (ms: number) => `${(ms / 1000).toFixed(ms < 10000 ? 1 : 0)} 秒`;

/**
 * 流式思考折叠条：idle / streaming / done / error 四态。
 * 流式中自动展开并实时计时（直接写 DOM，不重渲染），完成后自动收起，点击可再展开查看步骤。
 */
export function ChainOfThought({
  status = "idle",
  steps,
  summary,
  startedAt,
  durationMs,
  open: openProp,
  onOpenChange,
  autoCollapse = true,
  errorText = "思考中断",
  className,
  ...props
}: ChainOfThoughtProps) {
  const reduceMotion = useReducedMotion();
  const [inner, setInner] = React.useState(status === "streaming");
  const open = openProp ?? inner;
  const timerRef = React.useRef<HTMLSpanElement | null>(null);
  const startRef = React.useRef<number | null>(null);
  const panelId = React.useId();
  const prevStatus = React.useRef(status);

  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInner(next);
    onOpenChange?.(next);
  };

  // 状态切换时自动展开或收起
  React.useEffect(() => {
    const prev = prevStatus.current;
    prevStatus.current = status;
    if (prev === status || openProp !== undefined) return;
    if (status === "streaming") setInner(true);
    if (status === "done" && autoCollapse) setInner(false);
    if (status === "error") setInner(true);
  }, [autoCollapse, openProp, status]);

  React.useEffect(() => {
    if (status !== "streaming") {
      startRef.current = null;
      return;
    }
    startRef.current = startedAt ?? Date.now();
    const id = window.setInterval(() => {
      if (timerRef.current && startRef.current !== null) {
        timerRef.current.textContent = fmtSeconds(Date.now() - startRef.current);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [startedAt, status]);

  const icon =
    status === "streaming" ? (
      <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
    ) : status === "error" ? (
      <AlertCircle className="size-3.5 text-danger" aria-hidden="true" />
    ) : (
      <Brain className="size-3.5" aria-hidden="true" />
    );

  const heading =
    status === "streaming" ? (
      <>
        正在思考 <span ref={timerRef} className="font-mono-num">0.0 秒</span>
      </>
    ) : status === "done" ? (
      durationMs !== undefined ? `思考了 ${fmtSeconds(durationMs)}` : "思考完成"
    ) : status === "error" ? (
      errorText
    ) : (
      "等待开始"
    );

  return (
    <div data-status={status} className={cn("w-full rounded-well border border-line bg-surface text-fg", className)} {...props}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        disabled={status === "idle" && steps.length === 0}
        onClick={() => setOpen(!open)}
        className="flex w-full cursor-pointer items-center gap-2 rounded-well px-3 py-2 text-left text-xs text-fg-secondary outline-none hover:text-fg focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-default"
      >
        <span className="shrink-0 text-fg-muted">{icon}</span>
        <span className="shrink-0 font-medium">{heading}</span>
        {status === "streaming" && summary && <span className="min-w-0 flex-1 truncate text-fg-muted">· {summary}</span>}
        <ChevronDown
          className={cn("ml-auto size-3.5 shrink-0 transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>
      <span className="sr-only" aria-live="polite">
        {status === "done" ? "思考完成" : status === "error" ? errorText : ""}
      </span>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            key="panel"
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1, transition: EASE_OUT }}
            exit={reduceMotion ? undefined : { height: 0, opacity: 0, transition: EASE_EXIT }}
            className="overflow-hidden"
          >
            <ol className="list-none space-y-2 border-t border-line px-3 py-2.5">
              {steps.map((step) => {
                const s = step.status ?? (status === "done" ? "done" : "pending");
                return (
                  <li key={step.id} className="flex gap-2 text-xs">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-pill border",
                        s === "done" && "border-success-border bg-success-soft text-success",
                        s === "active" && "border-accent-border text-accent",
                        s === "error" && "border-danger-border bg-danger-soft text-danger",
                        s === "pending" && "border-line text-fg-muted"
                      )}
                    >
                      {s === "done" ? (
                        <Check className="size-2.5" />
                      ) : s === "active" ? (
                        <Loader2 className="size-2.5 animate-spin motion-reduce:animate-none" />
                      ) : s === "error" ? (
                        <AlertCircle className="size-2.5" />
                      ) : null}
                    </span>
                    <div className="min-w-0 space-y-0.5">
                      <p className={cn(s === "pending" ? "text-fg-muted" : "text-fg")}>
                        {step.title}
                        <span className="sr-only">
                          {s === "done" ? "，已完成" : s === "active" ? "，进行中" : s === "error" ? "，出错" : "，未开始"}
                        </span>
                      </p>
                      {step.detail && <div className="leading-relaxed text-fg-muted">{step.detail}</div>}
                    </div>
                  </li>
                );
              })}
            </ol>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
