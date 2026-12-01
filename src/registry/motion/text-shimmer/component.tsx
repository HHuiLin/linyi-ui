"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

type ShimmerTag = "span" | "p" | "div" | "h1" | "h2" | "h3" | "h4" | "strong";

export interface TextShimmerProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  children: string;
  /** 渲染的标签，默认 span */
  as?: ShimmerTag;
  /** 扫过一次的时长（秒），默认 2 */
  duration?: number;
  /** 高光宽度系数，按字数放大，默认 2 */
  spread?: number;
  /** 底色，默认次要文字色 */
  baseColor?: string;
  /** 高光色，默认主文字色 */
  highlightColor?: string;
}

/**
 * 扫光文字：渐变铺在文字上，用 background-position 平移高光。
 * 减弱动效时去掉渐变，只显示底色文字。
 */
export function TextShimmer({
  children,
  as: Tag = "span",
  duration = 2,
  spread = 2,
  baseColor = "var(--fg-muted)",
  highlightColor = "var(--fg-primary)",
  className,
  style,
  ...props
}: TextShimmerProps) {
  const width = Math.max(24, children.length * spread * 4);

  return (
    <Tag
      className={cn(
        "linyi-text-shimmer inline-block bg-clip-text text-transparent",
        className
      )}
      style={
        {
          "--shimmer-duration": `${duration}s`,
          "--shimmer-base": baseColor,
          "--shimmer-spread": `${width}px`,
          backgroundSize: "250% 100%, auto",
          backgroundRepeat: "no-repeat",
          backgroundImage: `linear-gradient(90deg, transparent calc(50% - var(--shimmer-spread)), ${highlightColor}, transparent calc(50% + var(--shimmer-spread))), linear-gradient(${baseColor}, ${baseColor})`,
          WebkitBackgroundClip: "text",
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      {children}
    </Tag>
  );
}
