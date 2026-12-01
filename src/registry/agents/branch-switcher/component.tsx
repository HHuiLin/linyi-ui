"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { cn } from "@/lib/cn";

export interface BranchSwitcherProps extends Omit<React.ComponentPropsWithRef<"div">, "onChange"> {
  /** 分支总数 */
  count: number;
  /** 受控：当前分支，从 0 开始 */
  activeIndex?: number;
  defaultIndex?: number;
  onChange?: (index: number) => void;
  /** 传入后显示「重新生成」按钮 */
  onRegenerate?: () => void;
  /** 正在生成新分支 */
  regenerating?: boolean;
  /** 与上一分支的差异说明 */
  diffHint?: React.ReactNode;
  label?: string;
}

/**
 * 消息分支切换：在同一条回复的多个版本间切换，显示「2 / 3」。
 * 组内左右方向键切换，Home/End 到首尾；切换结果通过 aria-live 播报。
 */
export function BranchSwitcher({
  count,
  activeIndex: activeProp,
  defaultIndex,
  onChange,
  onRegenerate,
  regenerating = false,
  diffHint,
  label = "回复版本",
  className,
  onKeyDown,
  ...props
}: BranchSwitcherProps) {
  const last = Math.max(0, count - 1);
  const [inner, setInner] = React.useState(defaultIndex ?? last);
  const index = Math.min(last, Math.max(0, activeProp ?? inner));

  const go = (next: number) => {
    const clamped = Math.min(last, Math.max(0, next));
    if (clamped === index) return;
    if (activeProp === undefined) setInner(clamped);
    onChange?.(clamped);
  };

  const btn =
    "inline-flex size-6 cursor-pointer items-center justify-center rounded-[6px] text-fg-muted outline-none transition-colors hover:bg-well hover:text-fg focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-35";

  return (
    <div
      role="group"
      aria-label={label}
      className={cn("inline-flex flex-wrap items-center gap-1 text-xs text-fg-secondary", className)}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        if (event.key === "ArrowLeft") go(index - 1);
        else if (event.key === "ArrowRight") go(index + 1);
        else if (event.key === "Home") go(0);
        else if (event.key === "End") go(last);
        else return;
        event.preventDefault();
      }}
      {...props}
    >
      <button type="button" aria-label="上一个版本" className={btn} disabled={index <= 0} onClick={() => go(index - 1)}>
        <ChevronLeft className="size-3.5" aria-hidden="true" />
      </button>
      <span className="min-w-[2.75rem] text-center font-mono-num tabular-nums" aria-hidden="true">
        {count ? index + 1 : 0} / {count}
      </span>
      <button type="button" aria-label="下一个版本" className={btn} disabled={index >= last} onClick={() => go(index + 1)}>
        <ChevronRight className="size-3.5" aria-hidden="true" />
      </button>
      {onRegenerate && (
        <button
          type="button"
          aria-label="重新生成"
          title="重新生成"
          className={cn(btn, "ml-1")}
          disabled={regenerating}
          onClick={onRegenerate}
        >
          <RefreshCw className={cn("size-3.5", regenerating && "animate-spin motion-reduce:animate-none")} aria-hidden="true" />
        </button>
      )}
      {diffHint && <span className="ml-1.5 text-[11px] text-fg-muted">{diffHint}</span>}
      <span className="sr-only" aria-live="polite">
        第 {index + 1} 个版本，共 {count} 个
      </span>
    </div>
  );
}
