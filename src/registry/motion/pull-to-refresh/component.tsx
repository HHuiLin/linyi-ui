"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { animate, motion, useMotionValue, useReducedMotionConfig, useTransform } from "motion/react";
import { cn } from "@/lib/cn";
import { SPRING_SMOOTH } from "@/lib/motion";
import { useDragGate } from "@/lib/touch";

export type PullToRefreshStatus = "idle" | "pulling" | "ready" | "refreshing";

const DEFAULT_LABELS = {
  pulling: "下拉即可刷新",
  release: "松手即可刷新",
  refreshing: "正在刷新",
  refresh: "刷新",
  label: "可刷新内容",
};

export interface PullToRefreshProps {
  /** 超过阈值松手后执行。写成异步函数时，指示会等到它结束 */
  onRefresh: () => void;
  children: React.ReactNode;
  /** 外部刷新进行中时，指示保持展开 */
  refreshing?: boolean;
  /** 关掉下拉和刷新按钮 */
  disabled?: boolean;
  /** 触发刷新需要下拉的距离，单位像素。默认 76 */
  threshold?: number;
  /** 下拉的最远距离，单位像素。默认 132 */
  maxPull?: number;
  /** 刷新时内容停留的偏移，单位像素。默认 68 */
  holdDistance?: number;
  /** 还没到阈值时的提示 */
  pullingLabel?: React.ReactNode;
  /** 已经超过阈值时的提示 */
  releaseLabel?: React.ReactNode;
  /** 正在刷新时的提示 */
  refreshingLabel?: React.ReactNode;
  /** 滚动区域的可读名称 */
  ariaLabel?: string;
  /** 替换内置文案 */
  labels?: Partial<typeof DEFAULT_LABELS>;
  /** 加在滚动容器上的类名 */
  className?: string;
  /** 加在跟着下拉移动的内容上的类名 */
  contentClassName?: string;
  /** 加在顶部指示上的类名 */
  indicatorClassName?: string;
  /**
   * 触屏上先按住 300 毫秒再下拉。默认开启：放在页面中间时，往下滑页面不会误拉。
   * 组件本身就是整页的滚动容器时可以关掉。
   */
  holdToPull?: boolean;
}

function resistedDistance(distance: number, maxPull: number) {
  return maxPull * (1 - Math.exp(-Math.max(0, distance) / maxPull));
}

function isControlTarget(target: EventTarget | null) {
  return target instanceof Element && Boolean(target.closest("button, a, input, textarea, select"));
}

export function PullToRefresh({
  onRefresh,
  children,
  refreshing = false,
  disabled = false,
  threshold = 76,
  maxPull = 132,
  holdDistance = 68,
  pullingLabel,
  releaseLabel,
  refreshingLabel,
  ariaLabel,
  labels,
  className,
  contentClassName,
  indicatorClassName,
  holdToPull = true,
}: PullToRefreshProps) {
  const copy = { ...DEFAULT_LABELS, ...labels };
  const reduce = useReducedMotionConfig() ?? false;
  const rootRef = React.useRef<HTMLElement>(null);
  const gestureRef = React.useRef({ active: false, startX: 0, startY: 0, pointerId: -1 });
  const gate = useDragGate(rootRef, "hold");
  const animationRef = React.useRef<{ stop: () => void } | null>(null);
  const statusRef = React.useRef<PullToRefreshStatus>("idle");
  const [status, setStatusState] = React.useState<PullToRefreshStatus>("idle");
  const [internalRefreshing, setInternalRefreshing] = React.useState(false);
  const pullThreshold = Math.max(24, threshold);
  const pullLimit = Math.max(maxPull, pullThreshold + 24);
  const restingDistance = Math.min(Math.max(0, holdDistance), pullThreshold);
  const y = useMotionValue(0);
  const indicatorOpacity = useTransform(y, [0, 10, pullThreshold], [0, 0.45, 1]);
  const isRefreshing = refreshing || internalRefreshing;
  const disabledRef = React.useRef(disabled);
  const externalRef = React.useRef(refreshing);
  const refreshingRef = React.useRef(isRefreshing);

  React.useLayoutEffect(() => {
    disabledRef.current = disabled;
    externalRef.current = refreshing;
    refreshingRef.current = isRefreshing;
  });

  const setStatus = React.useCallback((next: PullToRefreshStatus) => {
    if (statusRef.current === next) return;
    statusRef.current = next;
    setStatusState(next);
  }, []);

  const settle = React.useCallback(
    (target: number) => {
      animationRef.current?.stop();
      if (reduce) {
        y.set(target);
        return;
      }
      animationRef.current = animate(y, target, SPRING_SMOOTH);
    },
    [reduce, y]
  );

  const updatePull = React.useCallback(
    (distance: number) => {
      if (disabledRef.current || refreshingRef.current) return;
      animationRef.current?.stop();
      const next = resistedDistance(distance, pullLimit);
      y.set(next);
      setStatus(next >= pullThreshold ? "ready" : "pulling");
    },
    [pullLimit, pullThreshold, setStatus, y]
  );

  const runRefresh = React.useCallback(async () => {
    if (disabledRef.current || refreshingRef.current) return;
    setInternalRefreshing(true);
    setStatus("refreshing");
    settle(restingDistance);
    try {
      await onRefresh();
    } finally {
      setInternalRefreshing(false);
      if (!externalRef.current) {
        setStatus("idle");
        settle(0);
      }
    }
  }, [onRefresh, restingDistance, setStatus, settle]);

  const finishPull = React.useCallback(() => {
    const shouldRefresh = y.get() >= pullThreshold && !disabledRef.current && !refreshingRef.current;
    gestureRef.current = { active: false, startX: 0, startY: 0, pointerId: -1 };
    if (shouldRefresh) {
      void runRefresh();
      return;
    }
    setStatus("idle");
    settle(0);
  }, [pullThreshold, runRefresh, setStatus, settle, y]);

  React.useEffect(() => {
    if (isRefreshing) {
      setStatus("refreshing");
      settle(restingDistance);
      return;
    }
    if (statusRef.current === "refreshing") {
      setStatus("idle");
      settle(0);
    }
  }, [isRefreshing, restingDistance, setStatus, settle]);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const point = (touch: Touch) => ({
      pointerId: touch.identifier,
      pointerType: "touch",
      clientX: touch.clientX,
      clientY: touch.clientY,
    });
    const release = () => {
      gestureRef.current = { active: false, startX: 0, startY: 0, pointerId: -1 };
      gate.cancel();
    };
    const onTouchStart = (event: TouchEvent) => {
      gate.cancel();
      if (event.touches.length !== 1 || root.scrollTop > 0 || disabledRef.current || refreshingRef.current) return;
      const touch = event.touches[0];
      if (!touch || isControlTarget(event.target)) return;
      const begin = () => {
        gestureRef.current = { active: true, startX: touch.clientX, startY: touch.clientY, pointerId: -1 };
      };
      // 长按没到就滑动，闸门放手，页面照常滚动
      if (holdToPull) gate.down(point(touch), begin);
      else begin();
    };
    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (holdToPull && touch) gate.move(point(touch));
      const gesture = gestureRef.current;
      if (!gesture.active || !touch) return;
      const deltaX = touch.clientX - gesture.startX;
      const deltaY = touch.clientY - gesture.startY;
      if (root.scrollTop > 0 || deltaY < 0) {
        release();
        return;
      }
      if (Math.abs(deltaX) > deltaY) return;
      event.preventDefault();
      updatePull(deltaY);
    };
    const onTouchEnd = () => {
      const pulling = gestureRef.current.active;
      gate.cancel();
      if (pulling) finishPull();
    };
    root.addEventListener("touchstart", onTouchStart, { passive: true });
    root.addEventListener("touchmove", onTouchMove, { passive: false });
    root.addEventListener("touchend", onTouchEnd);
    root.addEventListener("touchcancel", onTouchEnd);
    return () => {
      root.removeEventListener("touchstart", onTouchStart);
      root.removeEventListener("touchmove", onTouchMove);
      root.removeEventListener("touchend", onTouchEnd);
      root.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [finishPull, gate, holdToPull, updatePull]);

  React.useEffect(() => () => animationRef.current?.stop(), []);

  const hint =
    status === "refreshing"
      ? (refreshingLabel ?? copy.refreshing)
      : status === "ready"
        ? (releaseLabel ?? copy.release)
        : (pullingLabel ?? copy.pulling);

  return (
    <section
      ref={rootRef}
      aria-label={ariaLabel ?? copy.label}
      aria-busy={isRefreshing || undefined}
      onPointerDown={(event) => {
        if (
          event.pointerType === "touch" ||
          event.button !== 0 ||
          event.currentTarget.scrollTop > 0 ||
          disabled ||
          isRefreshing ||
          isControlTarget(event.target)
        ) {
          return;
        }
        gestureRef.current = {
          active: true,
          startX: event.clientX,
          startY: event.clientY,
          pointerId: event.pointerId,
        };
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // 没有真实指针时捕获会失败，移动仍由元素上的事件继续。
        }
      }}
      onPointerMove={(event) => {
        const gesture = gestureRef.current;
        if (!gesture.active || gesture.pointerId !== event.pointerId) return;
        const deltaX = event.clientX - gesture.startX;
        const deltaY = event.clientY - gesture.startY;
        if (deltaY < 0 || Math.abs(deltaX) > deltaY) return;
        event.preventDefault();
        updatePull(deltaY);
      }}
      onPointerUp={(event) => {
        if (gestureRef.current.pointerId === event.pointerId) finishPull();
      }}
      onPointerCancel={(event) => {
        if (gestureRef.current.pointerId === event.pointerId) finishPull();
      }}
      className={cn(
        "relative w-full touch-manipulation overflow-y-auto overscroll-contain bg-canvas",
        status === "pulling" || status === "ready" ? "cursor-grabbing select-none" : "cursor-grab",
        (disabled || isRefreshing) && "cursor-default",
        className
      )}
    >
      <motion.div
        aria-hidden="true"
        style={reduce ? { opacity: indicatorOpacity } : { opacity: indicatorOpacity }}
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 z-10 flex h-14 items-center justify-center gap-1.5 text-[11px] text-fg-muted",
          indicatorClassName
        )}
      >
        <Loader2 className={cn("size-3.5", status === "refreshing" && "animate-spin motion-reduce:animate-none")} />
        <span>{hint}</span>
      </motion.div>
      <div aria-live="polite" className="sr-only">
        {status === "idle" ? "" : hint}
      </div>
      <motion.div style={reduce ? undefined : { y }} className={cn("relative min-h-full", contentClassName)}>
        <div className="flex justify-center pt-2">
          <button
            type="button"
            disabled={disabled || isRefreshing}
            onClick={() => void runRefresh()}
            className="inline-flex h-8 items-center rounded-control px-3 text-xs text-fg-secondary outline-none hover:bg-well focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-40"
          >
            {isRefreshing ? copy.refreshing : copy.refresh}
          </button>
        </div>
        {children}
      </motion.div>
    </section>
  );
}
