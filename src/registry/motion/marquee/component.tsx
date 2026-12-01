"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface MarqueeProps extends React.ComponentPropsWithRef<"div"> {
  /** 滚动方向，默认横向 */
  direction?: "horizontal" | "vertical";
  /** 反向滚动 */
  reverse?: boolean;
  /** 悬停时暂停，默认开启 */
  pauseOnHover?: boolean;
  /** 速度，像素每秒，默认 40 */
  speed?: number;
  /** 内容之间的间距，默认 1rem */
  gap?: string;
  /** 内容重复的组数，默认 3，内容较短时调大以铺满容器 */
  repeat?: number;
  /** 两端渐隐遮罩，默认开启 */
  fade?: boolean;
}

/**
 * 无缝跑马灯：内容复制多组，每组用 CSS translate3d 平移自身尺寸加间距后循环。
 * 时长按内容尺寸与 speed 换算，只在尺寸变化时更新一次 CSS 变量。
 */
export function Marquee({
  children,
  direction = "horizontal",
  reverse = false,
  pauseOnHover = true,
  speed = 40,
  gap = "1rem",
  repeat = 3,
  fade = true,
  className,
  style,
  ref,
  ...props
}: MarqueeProps) {
  const groupRef = React.useRef<HTMLDivElement | null>(null);
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const vertical = direction === "vertical";

  React.useEffect(() => {
    const group = groupRef.current;
    const root = rootRef.current;
    if (!group || !root) return;
    const update = () => {
      const size = vertical ? group.offsetHeight : group.offsetWidth;
      root.style.setProperty("--marquee-duration", `${Math.max(4, size / Math.max(1, speed))}s`);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(group);
    return () => ro.disconnect();
  }, [speed, vertical]);

  const mask = vertical
    ? "linear-gradient(to bottom, transparent, black 12%, black 88%, transparent)"
    : "linear-gradient(to right, transparent, black 8%, black 92%, transparent)";

  return (
    <div
      ref={(el) => {
        rootRef.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
      className={cn("group/marquee flex overflow-hidden", vertical ? "flex-col" : "flex-row", className)}
      style={
        {
          "--marquee-gap": gap,
          "--marquee-animation": vertical ? "linyi-marquee-y" : "linyi-marquee-x",
          "--marquee-direction": reverse ? "reverse" : "normal",
          gap,
          maskImage: fade ? mask : undefined,
          WebkitMaskImage: fade ? mask : undefined,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      {Array.from({ length: Math.max(2, repeat) }, (_, i) => (
        <div
          key={i}
          ref={i === 0 ? groupRef : undefined}
          aria-hidden={i > 0 || undefined}
          className={cn(
            "linyi-marquee-track flex shrink-0 justify-around [will-change:transform]",
            vertical ? "flex-col" : "flex-row",
            pauseOnHover && "group-hover/marquee:[animation-play-state:paused] group-focus-within/marquee:[animation-play-state:paused]"
          )}
          style={{ gap }}
        >
          {children}
        </div>
      ))}
    </div>
  );
}
