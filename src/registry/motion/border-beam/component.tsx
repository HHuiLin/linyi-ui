"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface BorderBeamProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** 光束长度（像素），默认 72 */
  size?: number;
  /** 绕一圈的时长（秒），默认 6 */
  duration?: number;
  /** 起始延迟（秒），多条光束错开时使用 */
  delay?: number;
  /** 边框宽度（像素），默认 1 */
  borderWidth?: number;
  /** 光束尾部颜色，默认透明 */
  colorFrom?: string;
  /** 光束头部颜色，默认强调色 */
  colorTo?: string;
  /** 反向绕行 */
  reverse?: boolean;
}

/**
 * 边框流光轨：放进任意 relative + 圆角容器内，沿 offset-path 绕边框走一圈。
 * 只占边框宽度，不影响内容点击；减弱动效时隐藏。
 */
export function BorderBeam({
  size = 72,
  duration = 6,
  delay = 0,
  borderWidth = 1,
  colorFrom = "transparent",
  colorTo = "var(--accent)",
  reverse = false,
  className,
  style,
  ...props
}: BorderBeamProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 rounded-[inherit]", className)}
      style={{
        // 只露出与 padding 等宽的一圈，光束在圈内移动
        padding: borderWidth,
        mask: "linear-gradient(black, black) content-box exclude, linear-gradient(black, black)",
        WebkitMask: "linear-gradient(black, black) content-box, linear-gradient(black, black)",
        WebkitMaskComposite: "xor",
        ...style,
      }}
      {...props}
    >
      <span
        className="linyi-border-beam absolute aspect-square"
        style={
          {
            width: size,
            offsetPath: `rect(0 auto auto 0 round ${size}px)`,
            offsetDistance: "0%",
            background: `linear-gradient(to left, ${colorTo}, ${colorFrom})`,
            "--beam-duration": `${duration}s`,
            "--beam-delay": `${-delay}s`,
            animationDirection: reverse ? "reverse" : "normal",
          } as React.CSSProperties
        }
      />
    </div>
  );
}
