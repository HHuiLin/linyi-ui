"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronDown, Copy, RefreshCw, Server } from "lucide-react";
import { cn } from "@/lib/cn";
import { EASE_EXIT, EASE_OUT } from "@/lib/motion";

export type McpServerStatus = "online" | "connecting" | "error" | "offline";

export interface McpTool {
  name: string;
  description?: string;
}

export interface McpServerCardProps extends Omit<React.ComponentPropsWithRef<"article">, "children"> {
  name: string;
  status: McpServerStatus;
  /** 传输方式，如 stdio、http */
  transport?: string;
  /** 最近一次往返延迟（毫秒） */
  latencyMs?: number;
  tools?: McpTool[];
  /** 错误说明，status 为 error 时显示 */
  errorMessage?: string;
  onReconnect?: () => void;
  /** 可复制的配置片段 */
  configSnippet?: string;
  /** 受控：工具列表是否展开 */
  toolsOpen?: boolean;
  defaultToolsOpen?: boolean;
  onToolsOpenChange?: (open: boolean) => void;
}

const STATUS: Record<McpServerStatus, { label: string; dot: string; text: string }> = {
  online: { label: "已连接", dot: "bg-success", text: "text-success" },
  connecting: { label: "连接中", dot: "bg-warning animate-pulse motion-reduce:animate-none", text: "text-warning" },
  error: { label: "连接失败", dot: "bg-danger", text: "text-danger" },
  offline: { label: "未连接", dot: "bg-fg-muted", text: "text-fg-muted" },
};

/** MCP 服务状态卡：连接状态、延迟、工具清单、重连与配置复制 */
export function McpServerCard({
  name,
  status,
  transport,
  latencyMs,
  tools = [],
  errorMessage,
  onReconnect,
  configSnippet,
  toolsOpen,
  defaultToolsOpen = false,
  onToolsOpenChange,
  className,
  ...props
}: McpServerCardProps) {
  const reduceMotion = useReducedMotion();
  const [innerOpen, setInnerOpen] = React.useState(defaultToolsOpen);
  const open = toolsOpen ?? innerOpen;
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<number | null>(null);
  const listId = React.useId();
  const s = STATUS[status];

  React.useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  const toggle = () => {
    if (toolsOpen === undefined) setInnerOpen(!open);
    onToolsOpenChange?.(!open);
  };

  const copy = async () => {
    if (!configSnippet) return;
    try {
      await navigator.clipboard?.writeText(configSnippet);
    } catch {
      // 剪贴板被拒时只给出视觉反馈
    }
    setCopied(true);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1400);
  };

  const btn =
    "inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] border border-line bg-surface px-2 text-[11px] text-fg-secondary outline-none transition-colors hover:bg-well hover:text-fg focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <article
      aria-label={`${name} MCP 服务`}
      data-status={status}
      className={cn("w-full rounded-well border border-line bg-surface text-fg", className)}
      {...props}
    >
      <header className="flex items-start gap-3 p-3">
        <span aria-hidden="true" className="inline-flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-well text-fg-secondary">
          <Server className="size-4" />
        </span>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-mono-num text-xs font-medium">{name}</h3>
            {transport && <span className="rounded-pill border border-line px-1.5 font-mono-num text-[10px] text-fg-muted">{transport}</span>}
          </div>
          <p className="flex flex-wrap items-center gap-x-2 text-[11px]" role="status">
            <span className="flex items-center gap-1.5">
              <span aria-hidden="true" className={cn("size-1.5 rounded-pill", s.dot)} />
              <span className={s.text}>{s.label}</span>
            </span>
            {status === "online" && latencyMs !== undefined && (
              <span className="font-mono-num text-fg-muted">延迟 {Math.round(latencyMs)}ms</span>
            )}
            {status === "online" && <span className="text-fg-muted">{tools.length} 个工具</span>}
          </p>
          {status === "error" && errorMessage && <p className="text-[11px] leading-relaxed text-danger">{errorMessage}</p>}
        </div>
        <div className="flex shrink-0 gap-1">
          {configSnippet && (
            <button type="button" className={btn} onClick={copy} aria-label="复制配置">
              {copied ? <Check className="size-3 text-success" aria-hidden="true" /> : <Copy className="size-3" aria-hidden="true" />}
              <span className="hidden sm:inline">{copied ? "已复制" : "配置"}</span>
            </button>
          )}
          {onReconnect && status !== "online" && (
            <button type="button" className={btn} onClick={onReconnect} disabled={status === "connecting"}>
              <RefreshCw className={cn("size-3", status === "connecting" && "animate-spin motion-reduce:animate-none")} aria-hidden="true" />
              重连
            </button>
          )}
        </div>
      </header>
      {tools.length > 0 && (
        <div className="border-t border-line">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={listId}
            onClick={toggle}
            className="flex w-full cursor-pointer items-center justify-between px-3 py-2 text-[11px] text-fg-secondary outline-none hover:text-fg focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
          >
            <span>工具清单</span>
            <ChevronDown className={cn("size-3.5 transition-transform motion-reduce:transition-none", open && "rotate-180")} aria-hidden="true" />
          </button>
          <AnimatePresence initial={false}>
            {open && (
              <motion.ul
                id={listId}
                key="tools"
                initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1, transition: EASE_OUT }}
                exit={reduceMotion ? undefined : { height: 0, opacity: 0, transition: EASE_EXIT }}
                className="list-none overflow-hidden px-3"
              >
                {tools.map((tool) => (
                  <li key={tool.name} className="flex gap-2 border-t border-line py-1.5 text-[11px] first:border-t-0">
                    <span className="shrink-0 font-mono-num text-fg">{tool.name}</span>
                    {tool.description && <span className="min-w-0 truncate text-fg-muted">{tool.description}</span>}
                  </li>
                ))}
                <li aria-hidden="true" className="h-1.5" />
              </motion.ul>
            )}
          </AnimatePresence>
        </div>
      )}
    </article>
  );
}
