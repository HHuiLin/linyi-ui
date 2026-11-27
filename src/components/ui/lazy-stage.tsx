"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { useInView } from "motion/react";
import { cn } from "@/lib/cn";

type InViewMargin = NonNullable<Parameters<typeof useInView>[1]>["margin"];

interface LazyStageProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** 进入视口前的占位内容；舞台尺寸由外层栅格决定，占位不会引起布局跳动 */
  fallback?: ReactNode;
  /** 提前挂载的视口外扩距离，默认上下各 200px */
  margin?: InViewMargin;
  /** 首屏可见区域可直接挂载，跳过视口检测 */
  eager?: boolean;
}

const DefaultFallback = () => (
  <div aria-hidden="true" className="h-16 w-24 rounded-xl bg-well opacity-40" />
);

/**
 * 实时预览舞台：进入视口（含外扩边距）后才挂载重组件，并用 `contain: paint`
 * 隔离内部重绘，避免一屏同时激活大量动效、滤镜或着色器导致掉帧与发热。
 */
export function LazyStage({
  children,
  className,
  style,
  fallback,
  margin = "200px 0px",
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
