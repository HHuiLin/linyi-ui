"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronRight, Wrench } from "lucide-react";
import { cn } from "@/lib/cn";
import { EASE_EXIT, EASE_OUT } from "@/lib/motion";

export type ToolCallStatus = "running" | "success" | "error";

export interface ToolCall {
  id: string;
  name: string;
  /** 相对本轮开始的毫秒数 */
  startMs: number;
  /** 耗时；运行中可不填，按 nowMs 计算 */
  durationMs?: number;
  status: ToolCallStatus;
  input?: unknown;
  output?: unknown;
}

export interface ToolCallTimelineProps extends Omit<React.ComponentPropsWithRef<"div">, "children"> {
  calls: ToolCall[];
  /** 当前相对时间，运行中的调用按它画到「此刻」 */
  nowMs?: number;
  /** 受控：展开详情的调用 id */
  expandedId?: string | null;
  onExpandedChange?: (id: string | null) => void;
  title?: string;
}

const STATUS = {
  running: { bar: "bg-info", label: "运行中", text: "text-info" },
  success: { bar: "bg-success", label: "成功", text: "text-success" },
  error: { bar: "bg-danger", label: "失败", text: "text-danger" },
} as const;

const fmtMs = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(ms >= 10000 ? 0 : 1)}s` : `${Math.round(ms)}ms`);

function pretty(value: unknown) {
  if (value === undefined) return "";
  return typeof value === "string" ? value : JSON.stringify(value, null, 2);
}

/**
 * 工具调用瀑布流：横轴按相对耗时排布，并发调用一目了然。
 * 条形用 clipPath 裁出起止区间，保留圆角；点击一行展开输入与输出。
 */
export function ToolCallTimeline({
  calls,
  nowMs,
  expandedId: expandedProp,
  onExpandedChange,
  title = "工具调用",
  className,
  ...props
}: ToolCallTimelineProps) {
  const reduceMotion = useReducedMotion();
  const [inner, setInner] = React.useState<string | null>(null);
  const expanded = expandedProp === undefined ? inner : expandedProp;
  const baseId = React.useId();

  const endOf = (c: ToolCall) => c.startMs + (c.durationMs ?? Math.max(0, (nowMs ?? c.startMs) - c.startMs));
  const total = Math.max(1, ...calls.map(endOf));

  const toggle = (id: string) => {
    const next = expanded === id ? null : id;
    if (expandedProp === undefined) setInner(next);
    onExpandedChange?.(next);
  };

  return (
    <div className={cn("w-full rounded-well border border-line bg-surface text-fg", className)} {...props}>
      <div className="flex items-center justify-between gap-3 border-b border-line px-3 py-2 text-xs">
        <span className="flex items-center gap-1.5 font-medium">
          <Wrench className="size-3.5 text-fg-muted" aria-hidden="true" />
          {title}
          <span className="font-mono-num text-fg-muted">{calls.length}</span>
        </span>
        <span className="font-mono-num text-[11px] text-fg-muted">总计 {fmtMs(total)}</span>
      </div>
      <ul className="list-none p-1">
        {calls.map((c) => {
          const s = STATUS[c.status];
          const end = endOf(c);
          const left = (c.startMs / total) * 100;
          const right = 100 - (Math.max(end, c.startMs + total * 0.01) / total) * 100;
          const open = expanded === c.id;
          const panelId = `${baseId}-${c.id}`;
          return (
            <li key={c.id}>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => toggle(c.id)}
                className="grid w-full cursor-pointer grid-cols-[minmax(0,9rem)_minmax(0,1fr)_3.5rem] items-center gap-2 rounded-[8px] px-2 py-1.5 text-left text-xs outline-none hover:bg-well focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="flex min-w-0 items-center gap-1">
                  <ChevronRight
                    className={cn("size-3 shrink-0 text-fg-muted transition-transform motion-reduce:transition-none", open && "rotate-90")}
                    aria-hidden="true"
                  />
                  <span className="truncate font-mono-num">{c.name}</span>
                </span>
                <span className="relative h-2.5 rounded-pill bg-well" aria-hidden="true">
                  <span
                    className={cn(
                      "absolute inset-0 rounded-pill transition-[clip-path] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                      s.bar,
                      c.status === "running" && "animate-pulse motion-reduce:animate-none"
                    )}
                    style={{ clipPath: `inset(0 ${right}% 0 ${left}% round 999px)` }}
                  />
                </span>
                <span className={cn("text-right font-mono-num text-[11px]", s.text)}>
                  {c.status === "running" && c.durationMs === undefined ? s.label : fmtMs(end - c.startMs)}
                </span>
                <span className="sr-only">
                  ，{s.label}，开始于 {fmtMs(c.startMs)}
                </span>
              </button>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    id={panelId}
                    key="detail"
                    initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1, transition: EASE_OUT }}
                    exit={reduceMotion ? undefined : { height: 0, opacity: 0, transition: EASE_EXIT }}
                    className="overflow-hidden"
                  >
                    <div className="grid gap-2 px-2 pt-1 pb-2.5 sm:grid-cols-2">
                      {[
                        ["输入", c.input],
                        ["输出", c.output],
                      ].map(([label, value]) => (
                        <div key={label as string} className="min-w-0 space-y-1">
                          <span className="text-[10px] text-fg-muted">{label as string}</span>
                          <pre tabIndex={0} aria-label={`${c.name} ${label as string}`} className="max-h-40 overflow-auto outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-[8px] border border-line bg-well p-2 font-mono-num text-[10px] leading-relaxed text-fg-secondary">
                            {pretty(value) || "—"}
                          </pre>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
      <div className="flex justify-between border-t border-line px-3 py-1.5 font-mono-num text-[10px] text-fg-muted" aria-hidden="true">
        <span>0</span>
        <span>{fmtMs(total / 2)}</span>
        <span>{fmtMs(total)}</span>
      </div>
    </div>
  );
}
