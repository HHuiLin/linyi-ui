"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { useInView } from "motion/react";
import { cn } from "@/lib/cn";

type InViewMargin = NonNullable<Parameters<typeof useInView>[1]>["margin"];

interface LazyStageProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** 进入视口前的占位。默认是透明空盒，不放灰色方块。 */
  fallback?: ReactNode;
  /** 提前挂载的视口外扩距离，默认上下各 450px */
  margin?: InViewMargin;
  /** 首屏可见区域可直接挂载，跳过视口检测 */
  eager?: boolean;
}

const DefaultFallback = () => <div aria-hidden="true" className="min-h-0 flex-1" />;

/**
 * 进入视口（含外扩边距）后才挂载重组件，并用 contain: paint 隔离内部重绘。
 * 未挂载时只留透明占位，画框本身保持可见。
 */
export function LazyStage({
  children,
  className,
  style,
  fallback,
  margin = "450px 0px",
  eager = false,
}: LazyStageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin });
  const mounted = eager || inView;

  return (
    <div ref={ref} className={cn("[contain:paint]", className)} style={style}>
      {mounted ? children : (fallback ?? <DefaultFallback />)}
    </div>
  );
}
