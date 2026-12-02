"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { Copy } from "lucide-react";
import { cn } from "@/lib/cn";
import { EASE_EXIT, SPRING_SWAP } from "@/lib/motion";

async function writeClipboard(text: string) {
  try {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 受限环境改走下面的兼容写法
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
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

export interface CopyButtonProps {
  /** 要复制的文字。传入函数时，在点击那一刻才读取 */
  value: string | (() => string);
  /** 写入剪贴板成功后调用，参数是刚刚复制的文字 */
  onCopy?: (value: string) => void;
  /** 对勾停留多久再回到复制图标，单位毫秒。默认 1400 */
  timeout?: number;
  /** 在图标旁边显示「复制 / 已复制」 */
  showLabel?: boolean;
  /** 复制二字。默认「复制」 */
  copyLabel?: string;
  /** 完成二字。默认「已复制」 */
  copiedLabel?: string;
  /** 不可点 */
  disabled?: boolean;
  className?: string;
}

/**
 * 复制按钮：图标自己收成对勾，停一会儿再回到复制图标，可以反复播放。
 */
export function CopyButton({
  value,
  onCopy,
  timeout = 1400,
  showLabel = false,
  copyLabel = "复制",
  copiedLabel = "已复制",
  disabled = false,
  className,
}: CopyButtonProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const [copied, setCopied] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const [play, setPlay] = React.useState(0);
  const timer = React.useRef<number | null>(null);

  React.useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    []
  );

  const resetLater = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setCopied(false);
      setFailed(false);
    }, timeout);
  };

  const handleClick = async () => {
    if (disabled) return;
    const text = typeof value === "function" ? value() : value;
    const ok = await writeClipboard(text);
    if (!ok) {
      setCopied(false);
      setFailed(true);
      resetLater();
      return;
    }
    setFailed(false);
    setCopied(true);
    setPlay((n) => n + 1);
    onCopy?.(text);
    resetLater();
  };

  const label = copied ? copiedLabel : copyLabel;
  const settle = reduce ? { duration: 0 } : SPRING_SWAP;
  const leave = reduce ? { duration: 0 } : EASE_EXIT;

  return (
    <>
      <motion.button
        type="button"
        data-state={copied ? "copied" : failed ? "failed" : "idle"}
        disabled={disabled}
        aria-label={showLabel ? undefined : label}
        whileTap={reduce || disabled ? undefined : { scale: 0.975 }}
        onClick={handleClick}
        className={cn(
          "inline-flex h-10 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-fg outline-none",
          "transition-[background-color,border-color,color] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]",
          "hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/35",
          "disabled:cursor-not-allowed disabled:opacity-45",
          copied && "border-success-border text-success",
          failed && "border-danger-border text-danger",
          showLabel ? "gap-1.5 rounded-pill px-3" : "w-10",
          className
        )}
      >
        <span className="relative grid size-4 place-items-center">
          <AnimatePresence mode="wait" initial={false}>
            {copied ? (
              <motion.span
                key={`check-${play}`}
                initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={settle}
                className="col-start-1 row-start-1"
              >
                <DrawnCheck draw={!reduce} />
              </motion.span>
            ) : (
              <motion.span
                key="copy"
                initial={reduce ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                transition={leave}
                className="col-start-1 row-start-1"
              >
                <Copy className="size-4" aria-hidden="true" />
              </motion.span>
            )}
          </AnimatePresence>
        </span>
        {showLabel ? (
          <span className="relative inline-grid overflow-hidden text-xs">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={label}
                initial={reduce ? false : { y: 4, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={reduce ? { opacity: 0 } : { y: -4, opacity: 0 }}
                transition={copied ? settle : leave}
              >
                {label}
              </motion.span>
            </AnimatePresence>
          </span>
        ) : null}
      </motion.button>
      <span role="status" className="sr-only">
        {copied ? copiedLabel : failed ? "复制失败，请手动选择内容" : ""}
      </span>
    </>
  );
}
