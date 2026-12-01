"use client";

import * as React from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { cn } from "@/lib/cn";
import { EASE_EXIT, EASE_OUT } from "@/lib/motion";

export interface StickyScrollItem {
  id: string;
  title: string;
  description: React.ReactNode;
  visual: React.ReactNode;
}

export interface StickyScrollRevealProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  items: StickyScrollItem[];
  /** 滚动容器；不传时跟随页面滚动 */
  container?: React.RefObject<HTMLElement | null>;
  /** 受控：当前高亮的条目 */
  activeId?: string;
  onActiveChange?: (id: string) => void;
  /** 每段文字的最小高度，决定滚动多远切换一次，默认 18rem */
  stepHeight?: string;
  /** 吸顶面板距离顶部的距离，默认 1.5rem */
  stickyTop?: string;
}

/**
 * 吸顶滚动联动：左侧文字随滚动前进，右侧面板吸顶并淡入切换。
 * 以组件自身宽度判断布局（容器查询），窄时改为图文堆叠，不吸顶。
 */
export function StickyScrollReveal({
  items,
  container,
  activeId,
  onActiveChange,
  stepHeight = "18rem",
  stickyTop = "1.5rem",
  className,
  ...props
}: StickyScrollRevealProps) {
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: listRef, container, offset: ["start center", "end center"] });
  const [innerIndex, setInnerIndex] = React.useState(0);
  const controlledIndex = activeId === undefined ? -1 : items.findIndex((i) => i.id === activeId);
  const index = controlledIndex >= 0 ? controlledIndex : innerIndex;

  // 只在跨过分段时更新一次状态
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const next = Math.min(items.length - 1, Math.max(0, Math.floor(p * items.length)));
    if (next === index) return;
    if (activeId === undefined) setInnerIndex(next);
    onActiveChange?.(items[next].id);
  });

  const current = items[index];

  return (
    <div className={cn("@container w-full", className)} {...props}>
      <div className="grid gap-8 @2xl:grid-cols-[1fr_1.1fr]">
        <div ref={listRef}>
          {items.map((item, i) => (
            <section
              key={item.id}
              aria-current={i === index ? "step" : undefined}
              className="flex flex-col justify-center gap-3 py-6 @2xl:py-0"
              style={{ minHeight: `min(${stepHeight}, 70vh)` }}
            >
              <span className="font-mono-num text-[11px] text-fg-muted">
                {String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
              </span>
              <h3
                className={cn(
                  "text-lg font-semibold tracking-tight transition-colors duration-200",
                  i === index ? "text-fg" : "text-fg-muted @2xl:text-fg-muted"
                )}
              >
                {item.title}
              </h3>
              <div className="text-sm leading-relaxed text-fg-secondary">{item.description}</div>
              {/* 窄布局时每段直接带上自己的画面 */}
              <div className="mt-2 @2xl:hidden">{item.visual}</div>
            </section>
          ))}
        </div>
        <div className="hidden @2xl:block">
          <div className="sticky" style={{ top: stickyTop }}>
            <div className="relative overflow-hidden rounded-panel border border-line bg-surface">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={current?.id}
                  initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0, transition: EASE_OUT }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -8, transition: EASE_EXIT }}
                >
                  {current?.visual}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
