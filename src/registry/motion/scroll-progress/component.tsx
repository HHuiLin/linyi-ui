"use client";

import * as React from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";
import { SPRING_PROGRESS } from "@/lib/motion";

export const scrollProgressVariants = cva("pointer-events-none left-0 right-0 origin-left", {
  variants: {
    position: {
      fixed: "fixed top-0 z-[var(--z-header)]",
      sticky: "sticky top-0 z-[1]",
      absolute: "absolute top-0",
    },
    tone: {
      accent: "bg-accent",
      ink: "bg-fg",
      gradient: "bg-[linear-gradient(90deg,var(--chart-1),var(--chart-3),var(--accent))]",
    },
    thickness: {
      thin: "h-0.5",
      regular: "h-[3px]",
      bold: "h-1",
    },
  },
  defaultVariants: { position: "fixed", tone: "accent", thickness: "regular" },
});

export interface ScrollProgressProps
  extends Pick<React.HTMLAttributes<HTMLDivElement>, "id" | "className">,
    VariantProps<typeof scrollProgressVariants> {
  /** 滚动容器；不传时读取页面滚动 */
  container?: React.RefObject<HTMLElement | null>;
  /** 跟随某个元素的阅读进度（例如文章正文） */
  target?: React.RefObject<HTMLElement | null>;
  /** 关闭弹簧，进度条与滚动严格同步 */
  instant?: boolean;
  style?: React.CSSProperties;
}

const { stiffness, damping, mass } = SPRING_PROGRESS as { stiffness: number; damping: number; mass: number };

/**
 * 阅读进度条：useScroll 得到 0–1 的进度，经 SPRING_PROGRESS 平滑后直接驱动 scaleX。
 * 只写 transform，不重渲染。
 */
export function ScrollProgress({
  container,
  target,
  instant = false,
  position,
  tone,
  thickness,
  className,
  style,
  ...props
}: ScrollProgressProps) {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    container,
    target,
    offset: target ? ["start start", "end end"] : undefined,
  });
  const smooth = useSpring(scrollYProgress, { stiffness, damping, mass });
  const scaleX = instant || reduceMotion ? scrollYProgress : smooth;

  return (
    <motion.div
      aria-hidden="true"
      className={cn(scrollProgressVariants({ position, tone, thickness }), className)}
      style={{ scaleX, ...style }}
      {...props}
    />
  );
}
