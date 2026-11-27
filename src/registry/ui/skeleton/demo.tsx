"use client";

import { Skeleton } from "./component";

export interface SkeletonDemoProps {
  animated?: boolean;
  compact?: boolean;
}

export function SkeletonDemo({
  animated = true,
  compact = false,
}: SkeletonDemoProps) {
  if (compact) {
    return (
      <div className="flex w-full max-w-[220px] items-center gap-3">
        <Skeleton shape="circle" animated={animated} className="size-9 shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton shape="line" animated={animated} className="w-3/4" />
          <Skeleton shape="line" animated={animated} className="w-1/2 h-2.5" />
        </div>
      </div>
    );
  }

  return (
    <div
      className="w-full max-w-sm rounded-panel border border-line bg-surface p-4 space-y-4"
      role="status"
      aria-busy="true"
      aria-label="内容加载中"
    >
      <div className="flex items-center gap-3">
        <Skeleton shape="circle" animated={animated} className="size-10 shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton shape="line" animated={animated} className="w-2/5 h-3.5" />
          <Skeleton shape="line" animated={animated} className="w-3/5 h-2.5" />
        </div>
      </div>
      <Skeleton shape="rect" animated={animated} className="h-24" />
      <div className="space-y-2">
        <Skeleton shape="line" animated={animated} className="w-full" />
        <Skeleton shape="line" animated={animated} className="w-4/5" />
      </div>
    </div>
  );
}
