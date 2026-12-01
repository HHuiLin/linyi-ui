"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

export const spotlightCardVariants = cva(
  "group/spotlight relative isolate overflow-hidden rounded-panel border border-line text-fg",
  {
    variants: {
      variant: {
        surface: "bg-surface",
        well: "bg-well",
        ink: "border-transparent bg-inverse text-fg-inverse",
      },
    },
    defaultVariants: { variant: "surface" },
  }
);

export interface SpotlightCardProps
  extends React.ComponentPropsWithRef<"div">,
    VariantProps<typeof spotlightCardVariants> {
  /** 光斑颜色，默认取强调色的半透明混色 */
  spotlightColor?: string;
  /** 光斑直径（像素），默认 320 */
  size?: number;
  /** 1px 边界跟随指针发亮，默认开启 */
  borderGlow?: boolean;
  /** 卡面跟随指针的柔光，默认开启 */
  surfaceGlow?: boolean;
}

/**
 * 边界追光卡片：指针移动时只写 --mx / --my 两个 CSS 变量，光斑由渐变绘制，React 不重渲染。
 * 触屏不响应，减弱动效时仍可显示静态光斑但不做淡入过渡。
 */
export function SpotlightCard({
  spotlightColor = "color-mix(in oklab, var(--accent) 55%, transparent)",
  size = 320,
  borderGlow = true,
  surfaceGlow = true,
  variant,
  className,
  style,
  children,
  onPointerMove,
  onPointerLeave,
  ref,
  ...props
}: SpotlightCardProps) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);

  const gradient = `radial-gradient(${size / 2}px circle at var(--mx, -999px) var(--my, -999px), ${spotlightColor}, transparent 70%)`;

  return (
    <div
      ref={(el) => {
        rootRef.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) ref.current = el;
      }}
      className={cn(spotlightCardVariants({ variant }), className)}
      style={style}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        if (event.pointerType === "touch") return;
        const el = rootRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        el.style.setProperty("--my", `${event.clientY - rect.top}px`);
        el.dataset.spotlight = "on";
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        if (rootRef.current) rootRef.current.dataset.spotlight = "off";
      }}
      {...props}
    >
      {surfaceGlow && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-[1] opacity-0 transition-opacity duration-300 group-data-[spotlight=on]/spotlight:opacity-[0.18] motion-reduce:transition-none"
          style={{ background: gradient }}
        />
      )}
      {borderGlow && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] rounded-[inherit] p-px opacity-0 transition-opacity duration-300 group-data-[spotlight=on]/spotlight:opacity-100 motion-reduce:transition-none"
          style={{
            background: gradient,
            mask: "linear-gradient(black, black) content-box exclude, linear-gradient(black, black)",
            WebkitMask: "linear-gradient(black, black) content-box, linear-gradient(black, black)",
            WebkitMaskComposite: "xor",
          }}
        />
      )}
      {children}
    </div>
  );
}
