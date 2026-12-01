"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";
import { EASE_EXIT, SPRING_SNAPPY } from "@/lib/motion";

export interface AnimatedListProps<T> extends Omit<React.ComponentPropsWithRef<"ul">, "children"> {
  /** 列表数据，数组第一项显示在最上面 */
  items: T[];
  getKey: (item: T) => string;
  renderItem: (item: T, index: number) => React.ReactNode;
  /** 最多显示几条，超出的从底部移除 */
  maxVisible?: number;
  /** 新条目播报给读屏，默认开启 */
  announce?: boolean;
}

/**
 * 动态事件队列：新条目从顶部压入，其余条目用 layout 位移让位，只动 transform 与 opacity。
 * 数据完全受控；需要演示步进时用 useAnimatedListStepper。
 */
export function AnimatedList<T>({
  items,
  getKey,
  renderItem,
  maxVisible,
  announce = true,
  className,
  ...props
}: AnimatedListProps<T>) {
  const reduceMotion = useReducedMotion();
  const shown = maxVisible ? items.slice(0, maxVisible) : items;

  return (
    <ul
      aria-live={announce ? "polite" : undefined}
      aria-relevant="additions"
      className={cn("flex list-none flex-col gap-2 p-0", className)}
      {...props}
    >
      <AnimatePresence initial={false}>
        {shown.map((item, index) => (
          <motion.li
            key={getKey(item)}
            layout={reduceMotion ? false : "position"}
            initial={reduceMotion ? false : { opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: SPRING_SNAPPY }}
            exit={reduceMotion ? undefined : { opacity: 0, scale: 0.96, transition: EASE_EXIT }}
            transition={SPRING_SNAPPY}
          >
            {renderItem(item, index)}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

/**
 * 演示步进：从 source 中按间隔逐条取出压入队列，可暂停、清空。
 * 离开视口或 paused 时停止计时。
 */
export function useAnimatedListStepper<T>(
  source: T[],
  { interval = 1600, paused = false, maxItems = 6 }: { interval?: number; paused?: boolean; maxItems?: number } = {}
) {
  const [items, setItems] = React.useState<{ item: T; key: string }[]>([]);
  const cursor = React.useRef(0);
  const serial = React.useRef(0);

  const push = React.useCallback(() => {
    if (source.length === 0) return;
    const item = source[cursor.current % source.length];
    cursor.current += 1;
    serial.current += 1;
    const key = `step-${serial.current}`;
    setItems((prev) => [{ item, key }, ...prev].slice(0, maxItems));
  }, [maxItems, source]);

  const clear = React.useCallback(() => setItems([]), []);

  React.useEffect(() => {
    if (paused) return;
    const id = window.setInterval(push, interval);
    return () => window.clearInterval(id);
  }, [interval, paused, push]);

  return { items, push, clear };
}
