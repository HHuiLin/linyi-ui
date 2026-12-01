"use client";

import * as React from "react";
import { ArrowDown } from "lucide-react";
import { useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";

export interface MessageScrollerProps {
  children: React.ReactNode;
  /** 读者留在末尾时，新内容继续贴着底部。默认开着 */
  followOutput?: boolean;
  /** 离底部小于这个距离（像素）时，算还在末尾。默认 56 */
  followThreshold?: number;
  /** 跟随末尾时平滑滚动。默认开着 */
  smooth?: boolean;
  /** 跟随状态变化时调用。true 表示正贴着末尾 */
  onFollowChange?: (following: boolean) => void;
  /** 滚动区域的名字。默认「对话记录」 */
  label?: string;
  /** 还在接收新内容 */
  busy?: boolean;
  /** 离开末尾后显示回到底部的按钮。默认显示 */
  jumpButton?: boolean;
  className?: string;
  /** 加在滚动视口上的类名 */
  viewportClassName?: string;
  /** 加在内容包裹层上的类名 */
  contentClassName?: string;
}

/**
 * 对话滚动：流式输出时贴着底部，读者向上滚之后不再被拉回去。
 */
export function MessageScroller({
  children,
  followOutput = true,
  followThreshold = 56,
  smooth = true,
  onFollowChange,
  label = "对话记录",
  busy = false,
  jumpButton = true,
  className,
  viewportClassName,
  contentClassName,
}: MessageScrollerProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const followingRef = React.useRef(followOutput);
  const [following, setFollowing] = React.useState(followOutput);
  const programmatic = React.useRef(false);
  const lastTop = React.useRef(0);
  const onFollowChangeRef = React.useRef(onFollowChange);
  onFollowChangeRef.current = onFollowChange;

  const commitFollowing = React.useCallback((next: boolean) => {
    if (followingRef.current === next) return;
    followingRef.current = next;
    setFollowing(next);
    onFollowChangeRef.current?.(next);
  }, []);

  const pin = React.useCallback(() => {
    const el = viewportRef.current;
    if (!el || !followOutput || !followingRef.current) return;
    programmatic.current = true;
    const top = el.scrollHeight;
    if (typeof el.scrollTo === "function") {
      el.scrollTo({ top, behavior: reduce || !smooth ? "auto" : "smooth" });
    } else {
      el.scrollTop = top;
    }
    lastTop.current = top;
    requestAnimationFrame(() => {
      programmatic.current = false;
    });
  }, [followOutput, reduce, smooth]);

  React.useLayoutEffect(() => {
    pin();
  });

  const release = () => commitFollowing(false);

  const resume = () => {
    commitFollowing(true);
    pin();
  };

  const onScroll = () => {
    const el = viewportRef.current;
    if (!el || programmatic.current) return;
    const top = el.scrollTop;
    const delta = top - lastTop.current;
    lastTop.current = top;
    const distance = el.scrollHeight - top - el.clientHeight;
    if (!followingRef.current) {
      if (delta > 0 && distance <= followThreshold) resume();
      return;
    }
    if (delta < 0 || distance > followThreshold) release();
  };

  const touchY = React.useRef<number | null>(null);

  return (
    <div className={cn("relative min-h-0", className)}>
      <div
        ref={viewportRef}
        role="log"
        aria-label={label}
        aria-busy={busy || undefined}
        aria-live="polite"
        aria-relevant="additions"
        tabIndex={0}
        data-following={following ? "true" : "false"}
        className={cn(
          "h-full min-h-0 overflow-y-auto overscroll-y-contain outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent/35",
          viewportClassName
        )}
        onScroll={onScroll}
        onWheel={(event) => {
          if (event.deltaY < 0) release();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowUp" || event.key === "PageUp" || event.key === "Home") {
            release();
          } else if (event.key === "End") {
            event.preventDefault();
            resume();
          }
        }}
        onTouchStart={(event) => {
          touchY.current = event.touches[0]?.clientY ?? null;
        }}
        onTouchMove={(event) => {
          const y = event.touches[0]?.clientY;
          if (y == null || touchY.current == null) return;
          if (y - touchY.current > 8) release();
        }}
      >
        <div className={cn("flex flex-col gap-3", contentClassName)}>{children}</div>
      </div>
      {jumpButton && !following ? (
        <button
          type="button"
          onClick={resume}
          className="absolute bottom-3 left-1/2 inline-flex h-8 -translate-x-1/2 items-center gap-1 rounded-pill border border-line bg-surface px-3 text-xs text-fg shadow-panel outline-none focus-visible:ring-2 focus-visible:ring-accent/35"
        >
          <ArrowDown className="size-3.5" aria-hidden="true" />
          回到最新
        </button>
      ) : null}
    </div>
  );
}
