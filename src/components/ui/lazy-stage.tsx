"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { useInView } from "motion/react";
import { cn } from "@/lib/cn";

type InViewMargin = NonNullable<Parameters<typeof useInView>[1]>["margin"];

interface LazyStageProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** 进入视口前的占位。默认是透明空盒，不放灰色方块。 */
  fallback?: ReactNode;
  /** 视口外扩。默认 0：没进屏幕的不挂。 */
  margin?: InViewMargin;
  /** 首屏可见区域可直接挂载，跳过视口检测 */
  eager?: boolean;
  /** 还没进屏幕、但已经很近时调用。只提前取脚本，不挂组件。 */
  onApproach?: () => void;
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
  margin = "0px",
  eager = false,
  onApproach,
}: LazyStageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin });
  const mounted = eager || inView;
  const approachRef = useRef(onApproach);
  approachRef.current = onApproach;

  useEffect(() => {
    const element = ref.current;
    if (!element || !approachRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        approachRef.current?.();
        observer.disconnect();
      },
      { rootMargin: "320px 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={cn("[contain:paint]", className)} style={style}>
      {mounted ? children : (fallback ?? <DefaultFallback />)}
    </div>
  );
}
