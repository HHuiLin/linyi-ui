"use client";

import * as React from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";
import { EASE_EXIT, EASE_OUT } from "@/lib/motion";

export interface WordRotateProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  words: string[];
  /** 每个词停留的毫秒数，默认 2400 */
  interval?: number;
  /** 受控：当前显示第几个词 */
  index?: number;
  onIndexChange?: (index: number) => void;
  /** 暂停轮换 */
  paused?: boolean;
  /** 读屏文字，默认把全部词用顿号连起来 */
  srText?: string;
}

/**
 * 词组轮换：所有词叠在同一格里撑出最大宽度，切换时只动 y 与 opacity，不改变布局。
 * 离开视口或减弱动效时停止计时。
 */
export function WordRotate({
  words,
  interval = 2400,
  index: indexProp,
  onIndexChange,
  paused = false,
  srText,
  className,
  ...props
}: WordRotateProps) {
  const ref = React.useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { margin: "0px 0px -10% 0px" });
  const reduceMotion = useReducedMotion();
  const [inner, setInner] = React.useState(0);
  const index = (indexProp ?? inner) % Math.max(1, words.length);
  const running = inView && !paused && !reduceMotion && words.length > 1;

  const indexRef = React.useRef(index);
  indexRef.current = index;
  const changeRef = React.useRef(onIndexChange);
  changeRef.current = onIndexChange;

  React.useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const next = (indexRef.current + 1) % words.length;
      if (indexProp === undefined) setInner(next);
      changeRef.current?.(next);
    }, interval);
    return () => window.clearInterval(id);
  }, [indexProp, interval, running, words.length]);

  return (
    <span ref={ref} className={cn("relative inline-grid align-bottom", className)} {...props}>
      <span className="sr-only">{srText ?? words.join("、")}</span>
      {words.map((word) => (
        <span key={word} aria-hidden="true" className="invisible col-start-1 row-start-1 whitespace-nowrap">
          {word}
        </span>
      ))}
      <span aria-hidden="true" className="col-start-1 row-start-1 overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={`${index}-${words[index]}`}
            className="inline-block whitespace-nowrap"
            initial={{ y: "70%", opacity: 0 }}
            animate={{ y: 0, opacity: 1, transition: EASE_OUT }}
            exit={{ y: "-70%", opacity: 0, transition: EASE_EXIT }}
          >
            {words[index]}
          </motion.span>
        </AnimatePresence>
      </span>
    </span>
  );
}
