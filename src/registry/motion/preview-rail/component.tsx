"use client";

import * as React from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";
import { EASE_EXIT, EASE_OUT, SPRING_SNAPPY } from "@/lib/motion";

export interface PreviewRailItem {
  id: string;
  /** 刻度的可读名称，也是卡片标题 */
  label: string;
  /** 卡片说明，读屏通过 aria-describedby 读到 */
  description?: React.ReactNode;
  /** 有地址时刻度是链接，否则是按钮 */
  href?: string;
}

export interface PreviewRailProps extends Omit<React.ComponentPropsWithRef<"nav">, "children" | "onChange"> {
  items: PreviewRailItem[];
  /** 受控：当前项 id */
  value?: string;
  /** 非受控：初始当前项 */
  defaultValue?: string;
  /** 点选刻度时回调 */
  onValueChange?: (id: string) => void;
  /** 竖排时卡片在右侧，横排时卡片在上方 */
  orientation?: "vertical" | "horizontal";
  /** 当前项的刻度保持半长并用强调色 */
  highlightActive?: boolean;
  /** aria-current 的取值：同页分节用 location，跨页导航用 page */
  currentType?: "location" | "page" | "step";
  /** 自定义卡片内容，默认显示标题和说明 */
  renderPreview?: (item: PreviewRailItem) => React.ReactNode;
}

/** 指向项全长，相邻项按距离逐级变短，其余保持短刻度 */
const STEPS = [1, 0.7, 0.5];
const REST = 0.34;
const ACTIVE = 0.62;

/**
 * 刻度预览导航：每项是一道细刻度，指上去刻度伸长，相邻刻度按距离逐级变短。
 * 只有一张卡片，跟着被指向的刻度滑过去，内容替换时旧的先走、新的再来。
 */
export function PreviewRail({
  items,
  value: valueProp,
  defaultValue,
  onValueChange,
  orientation = "vertical",
  highlightActive = true,
  currentType = "location",
  renderPreview,
  className,
  "aria-label": ariaLabel = "页面定位",
  ...props
}: PreviewRailProps) {
  const reduceMotion = useReducedMotion() ?? false;
  const vertical = orientation === "vertical";
  const uid = React.useId().replace(/:/g, "");

  const [innerValue, setInnerValue] = React.useState(defaultValue ?? items[0]?.id);
  const value = valueProp ?? innerValue;
  const activeIndex = Math.max(0, items.findIndex((item) => item.id === value));

  const [pointed, setPointed] = React.useState<number | null>(null);
  /** 触屏上点一下先钉住预览，再点同一项才跳转 */
  const [pinned, setPinned] = React.useState<number | null>(null);
  const [focusIndex, setFocusIndex] = React.useState(activeIndex);

  const navRef = React.useRef<HTMLElement | null>(null);
  const tickRefs = React.useRef<(HTMLElement | null)[]>([]);
  const lastPointerType = React.useRef<string>("mouse");
  const cardOffset = useMotionValue(0);
  const cardShown = React.useRef(false);

  const shownIndex = pointed ?? pinned;

  const select = (index: number) => {
    const item = items[index];
    if (!item) return;
    if (valueProp === undefined) setInnerValue(item.id);
    onValueChange?.(item.id);
  };

  // 卡片跟着刻度走；刚出现时直接放到位，不从上一次的位置滑过来
  React.useLayoutEffect(() => {
    if (shownIndex === null) {
      cardShown.current = false;
      return;
    }
    const tick = tickRefs.current[shownIndex];
    if (!tick) return;
    const center = vertical ? tick.offsetTop + tick.offsetHeight / 2 : tick.offsetLeft + tick.offsetWidth / 2;
    if (!cardShown.current || reduceMotion) cardOffset.jump(center);
    else animate(cardOffset, center, SPRING_SNAPPY);
    cardShown.current = true;
  }, [cardOffset, reduceMotion, shownIndex, vertical]);

  // 钉住的预览：点到导航外面就收起
  React.useEffect(() => {
    if (pinned === null) return;
    const onDown = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) setPinned(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [pinned]);

  const lengthOf = (index: number) => {
    if (shownIndex !== null) {
      const distance = Math.abs(index - shownIndex);
      if (distance < STEPS.length) return Math.max(STEPS[distance], highlightActive && index === activeIndex ? ACTIVE : 0);
    }
    return highlightActive && index === activeIndex ? ACTIVE : REST;
  };

  const moveFocus = (index: number) => {
    const next = (index + items.length) % items.length;
    setFocusIndex(next);
    setPointed(next);
    tickRefs.current[next]?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    const prevKey = vertical ? "ArrowUp" : "ArrowLeft";
    const nextKey = vertical ? "ArrowDown" : "ArrowRight";
    if (event.key === prevKey) moveFocus(index - 1);
    else if (event.key === nextKey) moveFocus(index + 1);
    else if (event.key === "Home") moveFocus(0);
    else if (event.key === "End") moveFocus(items.length - 1);
    else if (event.key === "Escape") {
      setPointed(null);
      setPinned(null);
      return;
    } else return;
    event.preventDefault();
  };

  const tickTransition = reduceMotion ? { duration: 0 } : SPRING_SNAPPY;
  const shownItem = shownIndex !== null ? items[shownIndex] : undefined;

  return (
    <nav
      ref={navRef}
      aria-label={ariaLabel}
      className={cn("relative inline-flex touch-manipulation", vertical ? "flex-col" : "flex-row", className)}
      onPointerLeave={() => setPointed(null)}
      {...props}
    >
      <ul className={cn("flex", vertical ? "flex-col py-1" : "flex-row px-1")}>
        {items.map((item, index) => {
          const active = index === activeIndex;
          const descId = item.description ? `${uid}-desc-${index}` : undefined;
          const shared = {
            ref: (el: HTMLElement | null) => {
              tickRefs.current[index] = el;
            },
            "aria-label": item.label,
            "aria-describedby": descId,
            "aria-current": active ? currentType : undefined,
            tabIndex: index === focusIndex ? 0 : -1,
            onPointerDown: (event: React.PointerEvent) => {
              lastPointerType.current = event.pointerType;
            },
            onPointerEnter: (event: React.PointerEvent) => {
              if (event.pointerType === "mouse") setPointed(index);
            },
            onFocus: () => {
              setFocusIndex(index);
              setPointed(index);
            },
            onBlur: (event: React.FocusEvent) => {
              if (!navRef.current?.contains(event.relatedTarget as Node)) setPointed(null);
            },
            onKeyDown: (event: React.KeyboardEvent) => onKeyDown(event, index),
            onClick: (event: React.MouseEvent) => {
              if (lastPointerType.current === "touch" && pinned !== index) {
                event.preventDefault();
                setPinned(index);
                return;
              }
              setPinned(null);
              select(index);
            },
            className: cn(
              "group/tick relative flex cursor-pointer items-center outline-none",
              vertical ? "h-3.5 w-8 justify-start" : "h-8 w-3.5 flex-col justify-end",
              "focus-visible:after:absolute focus-visible:after:-inset-0.5 focus-visible:after:rounded-[4px] focus-visible:after:ring-2 focus-visible:after:ring-accent"
            ),
          };
          const bar = (
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={vertical ? { scaleX: lengthOf(index) } : { scaleY: lengthOf(index) }}
              transition={tickTransition}
              className={cn(
                "block rounded-pill transition-colors duration-150 motion-reduce:transition-none",
                vertical ? "h-[2px] w-full origin-left" : "h-full w-[2px] origin-bottom",
                active && highlightActive ? "bg-accent" : shownIndex === index ? "bg-fg" : "bg-fg-muted/60 group-hover/tick:bg-fg-secondary"
              )}
            />
          );
          return (
            <li key={item.id} className="flex">
              {item.href ? (
                <a href={item.href} {...shared}>
                  {bar}
                </a>
              ) : (
                <button type="button" {...shared}>
                  {bar}
                </button>
              )}
              {descId && (
                <span id={descId} className="sr-only">
                  {item.description}
                </span>
              )}
            </li>
          );
        })}
      </ul>

      <motion.div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute z-[var(--z-popover)]",
          vertical ? "top-0 left-full ml-3" : "bottom-full left-0 mb-3"
        )}
        style={vertical ? { y: cardOffset } : { x: cardOffset }}
      >
        <AnimatePresence>
          {shownItem && (
            <motion.div
              key="card"
              initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.96 }}
              animate={{ opacity: 1, scale: 1, transition: reduceMotion ? { duration: 0 } : EASE_OUT }}
              exit={{ opacity: 0, scale: reduceMotion ? 1 : 0.96, transition: reduceMotion ? { duration: 0 } : EASE_EXIT }}
              className={cn(
                "w-56 overflow-hidden rounded-well border border-line bg-surface px-3 py-2.5 text-left shadow-panel",
                vertical ? "-translate-y-1/2 origin-left" : "-translate-x-1/2 origin-bottom"
              )}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={shownItem.id}
                  initial={{ opacity: 0, y: reduceMotion ? 0 : 4 }}
                  animate={{ opacity: 1, y: 0, transition: reduceMotion ? { duration: 0 } : { ...EASE_OUT, duration: 0.18 } }}
                  exit={{ opacity: 0, y: reduceMotion ? 0 : -2, transition: reduceMotion ? { duration: 0 } : { ...EASE_EXIT, duration: 0.1 } }}
                >
                  {renderPreview ? (
                    renderPreview(shownItem)
                  ) : (
                    <>
                      <p className="text-xs font-medium text-fg">{shownItem.label}</p>
                      {shownItem.description && (
                        <p className="mt-0.5 text-[11px] leading-relaxed text-fg-secondary">{shownItem.description}</p>
                      )}
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </nav>
  );
}
