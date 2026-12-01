"use client";

import * as React from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { cn } from "@/lib/cn";

type ScrollOffset = NonNullable<Parameters<typeof useScroll>[0]>["offset"];

export interface ScrollTextRevealProps extends Omit<React.HTMLAttributes<HTMLParagraphElement>, "children"> {
  children: string;
  /** 滚动容器；不传时跟随页面滚动 */
  container?: React.RefObject<HTMLElement | null>;
  /** 起止位置，默认段落顶部到视口 85% 时开始，底部到 35% 时全部显色 */
  offset?: ScrollOffset;
  /** 未显色时的不透明度，默认 0.18 */
  dimOpacity?: number;
}

/** 中文按字拆分，其他文字按空格拆分 */
function splitTokens(text: string) {
  const tokens: string[] = [];
  for (const part of text.split(/(\s+)/)) {
    if (!part) continue;
    if (/\s/.test(part)) {
      tokens.push(part);
    } else if (/[㐀-鿿豈-﫿　-〿＀-￯]/.test(part)) {
      tokens.push(...part.match(/[㐀-鿿豈-﫿　-〿＀-￯]|[^㐀-鿿豈-﫿　-〿＀-￯]+/g)!);
    } else {
      tokens.push(part);
    }
  }
  return tokens;
}

function Token({
  children,
  progress,
  range,
  dim,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
  dim: number;
}) {
  const opacity = useTransform(progress, range, [dim, 1]);
  return (
    <motion.span aria-hidden="true" style={{ opacity }}>
      {children}
    </motion.span>
  );
}

/**
 * 滚动逐词显色：滚动进度映射到每个字词的 opacity，由次要灰度提亮到主文字色。
 * 只写 opacity，不触发重渲染；减弱动效时直接全亮。
 */
export function ScrollTextReveal({
  children,
  container,
  offset = ["start 0.85", "end 0.35"],
  dimOpacity = 0.18,
  className,
  ...props
}: ScrollTextRevealProps) {
  const ref = React.useRef<HTMLParagraphElement | null>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, container, offset });
  const tokens = React.useMemo(() => splitTokens(children), [children]);
  const visible = tokens.filter((t) => !/^\s+$/.test(t)).length;

  let seen = 0;
  return (
    <p ref={ref} className={cn("relative text-fg", className)} {...props}>
      <span className="sr-only">{children}</span>
      {reduceMotion
        ? <span aria-hidden="true">{children}</span>
        : tokens.map((token, i) => {
            if (/^\s+$/.test(token)) return <span key={i} aria-hidden="true">{token}</span>;
            const start = seen / visible;
            seen += 1;
            return (
              <Token key={i} progress={scrollYProgress} range={[start, seen / visible]} dim={dimOpacity}>
                {token}
              </Token>
            );
          })}
    </p>
  );
}
