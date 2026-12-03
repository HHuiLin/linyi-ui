"use client";

import * as React from "react";
import { motion, useReducedMotionConfig } from "motion/react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/cn";
import { FADE_REDUCED_IN, SPRING_SMOOTH, SPRING_SNAPPY, staggerDelay } from "@/lib/motion";

export type InfiniteMasonryKey = string | number;

export interface InfiniteMasonryProps<T> {
  /** 已经加载的条目，按流的顺序 */
  items: readonly T[];
  /** 每个条目稳定唯一的键 */
  getItemKey: (item: T, index: number) => InfiniteMasonryKey;
  /** 渲染一张卡片 */
  renderItem: (item: T, index: number) => React.ReactNode;
  /** 滚到离末尾还剩几张时调用，加载下一页 */
  onLoadMore: () => void | Promise<void>;
  /** 还能不能继续加载；为 false 时在末尾显示结束态 */
  hasMore: boolean;
  /** 正在加载下一页，末尾显示占位卡 */
  loading?: boolean;
  /** 出错时的说明；有值时暂停自动加载 */
  error?: React.ReactNode;
  /** 出错卡上「重试」的回调；不传时不显示按钮 */
  onRetry?: () => void;
  /** 量出真实高度前的估计高度，像素 */
  estimateSize?: (item: T, index: number) => number;
  /** 最小列宽，像素；放不下就少一列 */
  minColumnWidth?: number;
  /** 最多几列 */
  maxColumns?: number;
  /** 卡片间距，像素 */
  gap?: number;
  /** 视口上下额外渲染的距离，像素 */
  overscan?: number;
  /** 离末尾还剩几张进入视口时开始加载 */
  prefetch?: number;
  /** 后加载的卡片升起淡入；首屏已有的卡片不动画 */
  animateItems?: boolean;
  /** 加载时显示几张占位卡 */
  loadingCount?: number;
  /** 没有条目、也没有更多时显示 */
  emptyState?: React.ReactNode;
  /** 全部加载完后显示在末尾 */
  endState?: React.ReactNode;
  /** 流的名称 */
  ariaLabel?: string;
  /** 合到滚动容器上，通常在这里给高度 */
  className?: string;
}

interface Placed {
  key: string;
  index: number;
  kind: "item" | "placeholder";
  x: number;
  y: number;
  width: number;
  height: number;
}

const PLACEHOLDER_HEIGHTS = [180, 240, 150, 210, 270, 190];

/** 占位卡：扫光骨架；减弱动效时只是静态色块 */
function PlaceholderCard({ reduce }: { reduce: boolean }) {
  return (
    <div className="relative h-full overflow-hidden rounded-2xl bg-surface-2">
      {!reduce && (
        <motion.div
          className="absolute inset-y-0 -left-1/2 w-1/2 bg-[linear-gradient(90deg,transparent,var(--color-line),transparent)] opacity-60"
          animate={{ x: ["0%", "400%"] }}
          transition={{ duration: 1.4, ease: "linear", repeat: Infinity }}
        />
      )}
    </div>
  );
}

/**
 * 无限瀑布流：按宽度排成几列，量出每张卡的真实高度，只渲染视口附近的卡片，
 * 滚到离末尾还剩几张时自动加载下一页。卡片按数据顺序进入 Tab 顺序。
 */
export function InfiniteMasonry<T>({
  items,
  getItemKey,
  renderItem,
  onLoadMore,
  hasMore,
  loading = false,
  error,
  onRetry,
  estimateSize = () => 240,
  minColumnWidth = 208,
  maxColumns = 4,
  gap = 12,
  overscan = 600,
  prefetch = 3,
  animateItems = true,
  loadingCount,
  emptyState,
  endState,
  ariaLabel = "无限瀑布流",
  className,
}: InfiniteMasonryProps<T>) {
  const reduce = useReducedMotionConfig() ?? false;
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(0);
  const [view, setView] = React.useState({ top: 0, height: 800 });
  const [heightsVersion, setHeightsVersion] = React.useState(0);
  const heights = React.useRef(new Map<string, number>());
  const [focusedKey, setFocusedKey] = React.useState<string | null>(null);
  const [forcedKey, setForcedKey] = React.useState<string | null>(null);

  /* ---------- 宽度与列数 ---------- */

  React.useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const update = () => {
      setWidth(el.clientWidth);
      setView({ top: el.scrollTop, height: el.clientHeight || 800 });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const columns = width > 0 ? Math.max(1, Math.min(maxColumns, Math.floor((width + gap) / (minColumnWidth + gap)))) : 1;
  const columnWidth = width > 0 ? (width - gap * (columns - 1)) / columns : 0;

  // 列数变化时，卡片用弹簧移到新位置；平时直接到位
  const [relayout, setRelayout] = React.useState(false);
  const lastColumns = React.useRef(columns);
  React.useEffect(() => {
    if (lastColumns.current === columns) return;
    lastColumns.current = columns;
    setRelayout(true);
    const timer = window.setTimeout(() => setRelayout(false), 600);
    return () => window.clearTimeout(timer);
  }, [columns]);

  /* ---------- 量高度：一个观察器看全部卡片 ---------- */

  const measureObserver = React.useRef<ResizeObserver | null>(null);
  React.useEffect(() => {
    let frame = 0;
    const observer = new ResizeObserver((entries) => {
      let changed = false;
      for (const entry of entries) {
        const key = (entry.target as HTMLElement).dataset.measureKey;
        if (!key) continue;
        const h = Math.round((entry.target as HTMLElement).offsetHeight);
        if (h > 0 && heights.current.get(key) !== h) {
          heights.current.set(key, h);
          changed = true;
        }
      }
      if (changed) {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => setHeightsVersion((v) => v + 1));
      }
    });
    measureObserver.current = observer;
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  const measureRef = React.useCallback((node: HTMLDivElement | null) => {
    if (node) measureObserver.current?.observe(node);
  }, []);

  /* ---------- 排位：最短列优先 ---------- */

  const keys = React.useMemo(() => items.map((item, index) => String(getItemKey(item, index))), [items, getItemKey]);
  const placeholderCount = loading && hasMore && !error ? loadingCount ?? columns * 2 : 0;

  const layout = React.useMemo(() => {
    const colHeights = new Array(columns).fill(0);
    const placed: Placed[] = [];
    const put = (key: string, index: number, kind: Placed["kind"], height: number) => {
      let col = 0;
      for (let c = 1; c < columns; c++) if (colHeights[c] < colHeights[col] - 0.5) col = c;
      const y = colHeights[col];
      placed.push({ key, index, kind, x: col * (columnWidth + gap), y, width: columnWidth, height });
      colHeights[col] = y + height + gap;
    };
    items.forEach((item, index) => {
      const key = keys[index];
      put(key, index, "item", heights.current.get(key) ?? estimateSize(item, index));
    });
    for (let i = 0; i < placeholderCount; i++) {
      put(`__placeholder-${i}`, items.length + i, "placeholder", PLACEHOLDER_HEIGHTS[i % PLACEHOLDER_HEIGHTS.length]);
    }
    const total = Math.max(0, Math.max(...colHeights) - gap);
    return { placed, total };
    // heightsVersion 触发重排
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, keys, columns, columnWidth, gap, estimateSize, placeholderCount, heightsVersion]);

  /* ---------- 可见区间：滚动时每帧最多算一次 ---------- */

  React.useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setView({ top: el.scrollTop, height: el.clientHeight || 800 }));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", onScroll);
    };
  }, []);

  const lo = view.top - overscan;
  const hi = view.top + view.height + overscan;
  const visible = layout.placed.filter(
    (p) => (p.y + p.height >= lo && p.y <= hi) || p.key === focusedKey || p.key === forcedKey
  );

  /* ---------- 自动加载 ---------- */

  const requested = React.useRef(-1);
  React.useEffect(() => {
    if (!hasMore || loading || error) return;
    if (requested.current === items.length) return;
    const near = layout.placed.some(
      (p) => p.kind === "item" && p.index >= items.length - prefetch && p.y <= view.top + view.height + gap
    );
    if (near || items.length === 0) {
      requested.current = items.length;
      void onLoadMore();
    }
  }, [hasMore, loading, error, items.length, layout, view, prefetch, gap, onLoadMore]);

  // 出错后按重试，允许同一长度再请求一次
  React.useEffect(() => {
    if (!error) return;
    requested.current = -1;
  }, [error]);

  /* ---------- 进场：首屏不动，后加载的按批错峰升起 ---------- */

  const seen = React.useRef<Set<string> | null>(null);
  if (seen.current === null) seen.current = new Set(keys);
  const fresh = React.useMemo(() => keys.filter((k) => !seen.current!.has(k)), [keys]);
  React.useEffect(() => {
    for (const k of keys) seen.current!.add(k);
  }, [keys]);

  /* ---------- 键盘：按数据顺序在卡片间移动 ---------- */

  const focusItem = (index: number) => {
    const target = layout.placed.find((p) => p.kind === "item" && p.index === index);
    const el = scrollRef.current;
    if (!target || !el) return false;
    setForcedKey(target.key);
    if (target.y < el.scrollTop || target.y + target.height > el.scrollTop + el.clientHeight) {
      el.scrollTop = Math.max(0, target.y - gap);
    }
    requestAnimationFrame(() => {
      el.querySelector<HTMLElement>(`[data-feed-key="${CSS.escape(target.key)}"]`)?.focus({ preventScroll: true });
    });
    return true;
  };

  const onItemKeyDown = (event: React.KeyboardEvent<HTMLElement>, index: number) => {
    if (event.target !== event.currentTarget) return;
    let next: number | null = null;
    if (event.key === "PageDown" || (event.key === "Tab" && !event.shiftKey)) next = index + 1;
    else if (event.key === "PageUp" || (event.key === "Tab" && event.shiftKey)) next = index - 1;
    else if (event.key === "Home" && event.ctrlKey) next = 0;
    else if (event.key === "End" && event.ctrlKey) next = items.length - 1;
    if (next === null || next < 0 || next >= items.length) return;
    // 下一张已经在页面里时，Tab 交给浏览器
    if (event.key === "Tab" && visible.some((p) => p.kind === "item" && p.index === next)) return;
    event.preventDefault();
    focusItem(next);
  };

  const total = layout.total;
  const empty = items.length === 0 && !hasMore && !loading && !error;
  const announcement = loading ? "正在加载更多" : items.length ? `已加载 ${items.length} 张` : "";

  return (
    <section aria-label={ariaLabel} data-slot="infinite-masonry" className="flex min-h-0 flex-col">
      <div
        ref={scrollRef}
        className={cn("relative h-[480px] overflow-y-auto overscroll-contain", className)}
        onFocusCapture={(e) => {
          const key = (e.target as HTMLElement).closest<HTMLElement>("[data-feed-key]")?.dataset.feedKey ?? null;
          setFocusedKey(key);
        }}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocusedKey(null);
        }}
      >
        {empty ? (
          <div className="flex h-full items-center justify-center p-6 text-center text-sm text-fg-muted">
            {emptyState ?? "还没有内容"}
          </div>
        ) : (
          <>
            <div role="feed" aria-busy={loading} aria-label={ariaLabel} className="relative" style={{ height: total }}>
              {visible.map((p) => {
                if (p.kind === "placeholder") {
                  return (
                    <div
                      key={p.key}
                      aria-hidden
                      className="absolute left-0 top-0"
                      style={{ width: p.width, height: p.height, transform: `translate(${p.x}px, ${p.y}px)` }}
                    >
                      <PlaceholderCard reduce={reduce} />
                    </div>
                  );
                }
                const item = items[p.index];
                const freshIndex = fresh.indexOf(p.key);
                const enter = animateItems && freshIndex >= 0;
                return (
                  <motion.div
                    key={p.key}
                    className="absolute left-0 top-0"
                    style={{ width: p.width }}
                    initial={false}
                    animate={{ x: p.x, y: p.y }}
                    transition={relayout && !reduce ? SPRING_SNAPPY : { duration: 0 }}
                  >
                    <motion.article
                      ref={measureRef}
                      data-measure-key={p.key}
                      data-feed-key={p.key}
                      tabIndex={0}
                      aria-posinset={p.index + 1}
                      aria-setsize={hasMore ? -1 : items.length}
                      onKeyDown={(e) => onItemKeyDown(e, p.index)}
                      initial={enter ? (reduce ? { opacity: 0 } : { opacity: 0, y: 12 }) : false}
                      animate={{ opacity: 1, y: 0 }}
                      transition={
                        reduce
                          ? FADE_REDUCED_IN
                          : { ...SPRING_SMOOTH, delay: enter ? staggerDelay(freshIndex, fresh.length, 0.04, 0.4) : 0 }
                      }
                      className="rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-accent/35"
                    >
                      {renderItem(item, p.index)}
                    </motion.article>
                  </motion.div>
                );
              })}
            </div>

            {error ? (
              <div className="mt-3 flex flex-col items-center gap-2 rounded-2xl border border-danger-border bg-danger-soft p-4 text-center text-sm text-danger">
                <p role="alert">{error}</p>
                {onRetry && (
                  <button
                    type="button"
                    onClick={onRetry}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs text-fg outline-none hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/35"
                  >
                    <RotateCcw className="size-3.5" aria-hidden />
                    重试
                  </button>
                )}
              </div>
            ) : !hasMore && items.length > 0 ? (
              <div tabIndex={0} className="py-5 text-center text-xs text-fg-muted outline-none focus-visible:text-fg">
                {endState ?? `已经到底了，共 ${items.length} 张`}
              </div>
            ) : null}
          </>
        )}
      </div>
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </section>
  );
}
