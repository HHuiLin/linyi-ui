"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotionConfig } from "motion/react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { EASE_LEAVE_PANEL, FADE_REDUCED_IN, FADE_REDUCED_OUT, SPRING_MORPH, SPRING_SMOOTH, staggerDelay } from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { useTapGuard } from "@/lib/touch";

export interface TreemapNode {
  /** 节点唯一标识 */
  id: string;
  label: string;
  /** 叶子节点的值；分组节点自动汇总子节点 */
  value?: number;
  /** 子节点；有子节点的瓦片可以点击下钻 */
  children?: TreemapNode[];
  /** 取第几号图表色，1 到 8；只对第一层生效，下层沿用所属分组的颜色 */
  colorIndex?: number;
}

export interface TreemapChartProps extends Omit<React.ComponentPropsWithRef<"div">, "children"> {
  data: TreemapNode[];
  title?: string;
  /** 根层在面包屑里的名字 */
  rootLabel?: string;
  height?: number;
  valueFormatter?: (value: number) => string;
  /** 受控：当前下钻路径，从第一层分组 id 开始 */
  path?: string[];
  defaultPath?: string[];
  onPathChange?: (path: string[]) => void;
  /** 交互音效，默认开启 */
  sound?: boolean;
}

interface Tile {
  node: TreemapNode;
  value: number;
  x: number;
  y: number;
  w: number;
  h: number;
  index: number;
}

const sumOf = (n: TreemapNode): number =>
  n.children?.length ? n.children.reduce((s, c) => s + sumOf(c), 0) : Math.max(0, n.value ?? 0);

/** 保序二分：按值把列表切成两半，沿长边切开，递归铺满 */
function binaryLayout(items: { node: TreemapNode; value: number; index: number }[], x: number, y: number, w: number, h: number, out: Tile[]) {
  if (!items.length) return;
  if (items.length === 1) {
    out.push({ ...items[0], x, y, w, h });
    return;
  }
  const total = items.reduce((s, i) => s + i.value, 0);
  let acc = 0;
  let split = 1;
  let best = Infinity;
  for (let i = 1; i < items.length; i++) {
    acc += items[i - 1].value;
    const diff = Math.abs(acc - total / 2);
    if (diff < best) {
      best = diff;
      split = i;
    }
  }
  const a = items.slice(0, split);
  const b = items.slice(split);
  const ra = total > 0 ? a.reduce((s, i) => s + i.value, 0) / total : 0.5;
  if (w >= h) {
    binaryLayout(a, x, y, w * ra, h, out);
    binaryLayout(b, x + w * ra, y, w * (1 - ra), h, out);
  } else {
    binaryLayout(a, x, y, w, h * ra, out);
    binaryLayout(b, x, y + h * ra, w, h * (1 - ra), out);
  }
}

const chartColor = (index: number) => `var(--chart-${(((index - 1) % 8) + 8) % 8 + 1})`;

function findPath(data: TreemapNode[], path: string[]) {
  const chain: TreemapNode[] = [];
  let level = data;
  for (const id of path) {
    const next = level.find((n) => n.id === id && n.children?.length);
    if (!next) break;
    chain.push(next);
    level = next.children!;
  }
  return { chain, level };
}

/**
 * 矩形树图：按值成比例铺满，点击分组下钻、面包屑返回；方向键在瓦片间游走。
 */
export function TreemapChart({
  data,
  title,
  rootLabel = "全部",
  height = 300,
  valueFormatter = (v) => v.toLocaleString("zh-CN"),
  path: pathProp,
  defaultPath = [],
  onPathChange,
  sound = true,
  className,
  ...props
}: TreemapChartProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const wrapRef = React.useRef<HTMLDivElement | null>(null);
  const tapGuard = useTapGuard();
  const [width, setWidth] = React.useState(520);
  const [innerPath, setInnerPath] = React.useState<string[]>(defaultPath);
  const rawPath = pathProp ?? innerPath;
  const { chain, level } = React.useMemo(() => findPath(data, rawPath), [data, rawPath]);
  const path = chain.map((n) => n.id);
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  const [focusIndex, setFocusIndex] = React.useState(0);
  const [origin, setOrigin] = React.useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [announce, setAnnounce] = React.useState("");
  const tileRefs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const firstRender = React.useRef(true);

  React.useEffect(() => {
    firstRender.current = false;
  }, []);

  React.useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = Math.round(entries[0]?.contentRect.width ?? 0);
      if (w > 0) setWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const rootIndex = chain.length ? data.findIndex((n) => n.id === chain[0].id) : -1;
  const baseColorIndex = chain.length ? chain[0].colorIndex ?? rootIndex + 1 : null;
  const levelTotal = level.reduce((s, n) => s + sumOf(n), 0);
  const grandTotal = data.reduce((s, n) => s + sumOf(n), 0);

  const tiles = React.useMemo(() => {
    const out: Tile[] = [];
    const items = level.map((node, index) => ({ node, value: sumOf(node), index })).filter((i) => i.value > 0);
    binaryLayout(items, 0, 0, width, height, out);
    return out;
  }, [level, width, height]);

  const colorFor = (t: Tile) => {
    if (baseColorIndex === null) return { bg: chartColor(t.node.colorIndex ?? t.index + 1), strong: true };
    const pct = Math.max(42, 100 - t.index * 12);
    return { bg: `color-mix(in oklab, ${chartColor(baseColorIndex)} ${pct}%, var(--bg-surface))`, strong: pct >= 70 };
  };

  const go = (next: string[], from?: Tile) => {
    if (pathProp === undefined) setInnerPath(next);
    onPathChange?.(next);
    setOrigin(from ? { x: from.x, y: from.y, w: from.w, h: from.h } : null);
    setActiveIndex(null);
    setFocusIndex(0);
    const target = findPath(data, next);
    setAnnounce(
      next.length ? `已进入${target.chain[target.chain.length - 1]?.label}，共 ${target.level.length} 项` : `已返回${rootLabel}`
    );
    if (sound) playSound("tap", { pitch: next.length > path.length ? 1.15 : 0.88, volume: 0.2 });
    requestAnimationFrame(() => tileRefs.current[0]?.focus({ preventScroll: true }));
  };

  const goUp = () => {
    if (path.length) go(path.slice(0, -1));
  };

  const moveTo = (i: number) => {
    setFocusIndex(i);
    tileRefs.current[i]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const cur = tiles[i];
    if (!cur) return;
    const cx = cur.x + cur.w / 2;
    const cy = cur.y + cur.h / 2;
    const pick = (ok: (t: Tile) => boolean) => {
      let best = -1;
      let dist = Infinity;
      tiles.forEach((t, j) => {
        if (j === i || !ok(t)) return;
        const d = Math.hypot(t.x + t.w / 2 - cx, t.y + t.h / 2 - cy);
        if (d < dist) {
          dist = d;
          best = j;
        }
      });
      return best;
    };
    let next = -1;
    if (e.key === "ArrowRight") next = pick((t) => t.x >= cur.x + cur.w - 1);
    else if (e.key === "ArrowLeft") next = pick((t) => t.x + t.w <= cur.x + 1);
    else if (e.key === "ArrowDown") next = pick((t) => t.y >= cur.y + cur.h - 1);
    else if (e.key === "ArrowUp") next = pick((t) => t.y + t.h <= cur.y + 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tiles.length - 1;
    else if (e.key === "Escape" || e.key === "Backspace") {
      if (!path.length) return;
      e.preventDefault();
      goUp();
      return;
    } else return;
    e.preventDefault();
    if (next >= 0) moveTo(next);
  };

  const active = activeIndex !== null ? tiles[activeIndex] : null;
  const levelKey = path.join("/") || "root";
  const enter = reduce || !origin
    ? undefined
    : {
        scaleX: origin.w / width,
        scaleY: origin.h / height,
        x: origin.x + origin.w / 2 - width / 2,
        y: origin.y + origin.h / 2 - height / 2,
      };

  return (
    <div
      ref={wrapRef}
      className={cn("w-full rounded-[16px] border border-line-strong bg-surface p-4 text-fg shadow-panel select-none", className)}
      {...props}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        {title && <div className="text-xs font-semibold tracking-tight text-fg">{title}</div>}
        <nav aria-label="下钻路径" className="flex flex-wrap items-center gap-0.5 text-[11px]">
          {[{ id: "", label: rootLabel }, ...chain].map((n, i, arr) => {
            const last = i === arr.length - 1;
            return (
              <React.Fragment key={n.id || "root"}>
                {i > 0 && <ChevronRight className="h-3 w-3 text-fg-muted" aria-hidden="true" />}
                <button
                  type="button"
                  disabled={last}
                  aria-current={last ? "location" : undefined}
                  onClick={() => go(path.slice(0, i))}
                  className={cn(
                    "rounded-[6px] px-1.5 py-0.5 touch-manipulation",
                    last ? "font-medium text-fg" : "text-fg-muted hover:bg-surface-hover hover:text-fg"
                  )}
                >
                  {n.label}
                </button>
              </React.Fragment>
            );
          })}
        </nav>
      </div>

      <div className="relative w-full overflow-hidden rounded-[10px]" style={{ height }} {...tapGuard.handlers}>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={levelKey}
            className="absolute inset-0"
            initial={enter ? { ...enter, opacity: 0.6 } : { opacity: 0 }}
            animate={{ scaleX: 1, scaleY: 1, x: 0, y: 0, opacity: 1 }}
            exit={{ opacity: 0, transition: reduce ? FADE_REDUCED_OUT : EASE_LEAVE_PANEL }}
            transition={reduce ? FADE_REDUCED_IN : SPRING_MORPH}
            style={{ transformOrigin: "50% 50%" }}
          >
            {tiles.map((t, i) => {
              const { bg, strong } = colorFor(t);
              const drill = Boolean(t.node.children?.length);
              const showText = t.w >= 40 && t.h >= 24;
              const share = levelTotal > 0 ? (t.value / levelTotal) * 100 : 0;
              const crumb = [...chain.map((c) => c.label), t.node.label].join(" / ");
              return (
                <motion.button
                  key={t.node.id}
                  ref={(el) => {
                    tileRefs.current[i] = el;
                  }}
                  type="button"
                  tabIndex={i === focusIndex ? 0 : -1}
                  aria-label={`${crumb}，${valueFormatter(t.value)}，占 ${share.toFixed(1)}%${drill ? "，回车下钻" : ""}`}
                  initial={firstRender.current && !reduce ? { opacity: 0, scale: 0.85 } : false}
                  animate={{ left: t.x, top: t.y, width: t.w, height: t.h, opacity: 1, scale: 1 }}
                  transition={
                    reduce
                      ? { duration: 0 }
                      : { ...SPRING_SMOOTH, delay: firstRender.current ? staggerDelay(i, tiles.length, 0.04, 0.4) : 0 }
                  }
                  onFocus={() => {
                    setFocusIndex(i);
                    setActiveIndex(i);
                  }}
                  onBlur={() => setActiveIndex(null)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setActiveIndex(i)}
                  onPointerLeave={(e) => e.pointerType === "mouse" && setActiveIndex(null)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                  onClick={() => {
                    if (drill) go([...path, t.node.id], t);
                    else setActiveIndex(activeIndex === i ? null : i);
                  }}
                  className={cn(
                    "absolute overflow-hidden border-2 border-surface p-2 text-left outline-none touch-manipulation",
                    "focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-inset",
                    drill ? "cursor-zoom-in" : "cursor-default",
                    activeIndex !== null && activeIndex !== i ? "brightness-[0.92]" : ""
                  )}
                  style={{ backgroundColor: bg, borderRadius: 8, color: strong ? "var(--fg-inverse)" : "var(--fg-primary)" }}
                >
                  {showText && (
                    <span className="block">
                      <span className="block truncate text-[11px] font-medium leading-tight">{t.node.label}</span>
                      {t.h >= 40 && (
                        <span className="mt-0.5 block font-mono-num text-[10px] leading-tight opacity-80">{share.toFixed(1)}%</span>
                      )}
                    </span>
                  )}
                </motion.button>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {active && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute z-20 min-w-[132px] -translate-x-1/2 rounded-[10px] border border-line-strong bg-surface/95 px-2.5 py-1.5 text-[11px] shadow-popover backdrop-blur-md"
            style={{
              left: Math.min(Math.max(active.x + active.w / 2, 72), width - 72),
              top: active.h > 110 ? active.y + active.h / 2 - 28 : active.y > 64 ? active.y - 58 : Math.min(active.y + active.h + 6, height - 56),
            }}
          >
            <div className="mb-0.5 font-medium text-fg">{active.node.label}</div>
            <div className="flex justify-between gap-3 text-fg-secondary">
              <span>数值</span>
              <span className="font-mono-num text-fg">{valueFormatter(active.value)}</span>
            </div>
            <div className="flex justify-between gap-3 text-fg-secondary">
              <span>{chain.length ? "占本层" : "占总量"}</span>
              <span className="font-mono-num text-fg">{((active.value / (levelTotal || 1)) * 100).toFixed(1)}%</span>
            </div>
            {chain.length > 0 && (
              <div className="flex justify-between gap-3 text-fg-secondary">
                <span>占总量</span>
                <span className="font-mono-num text-fg">{((active.value / (grandTotal || 1)) * 100).toFixed(1)}%</span>
              </div>
            )}
          </div>
        )}
      </div>

      <div role="status" aria-live="polite" className="sr-only">
        {announce}
      </div>
    </div>
  );
}
