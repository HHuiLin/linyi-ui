"use client";

import { Loader2 } from "lucide-react";
import { TextShimmer } from "./component";

export interface TextShimmerDemoProps {
  duration?: number;
  spread?: number;
  compact?: boolean;
}

export function TextShimmerDemo({ duration = 2, spread = 2, compact = false }: TextShimmerDemoProps) {
  return (
    <div className="flex flex-col items-center gap-3">
      <TextShimmer as="p" duration={duration} spread={spread} className="text-2xl font-semibold tracking-tight">
        正在生成组件草图
      </TextShimmer>
      {!compact && (
        <div className="flex items-center gap-2 rounded-pill border border-line bg-surface px-3 py-1.5 text-xs">
          <Loader2 className="size-3.5 animate-spin text-fg-muted motion-reduce:animate-none" aria-hidden="true" />
          <TextShimmer duration={duration * 0.8} spread={spread}>
            检索知识库中的 12 份文档
          </TextShimmer>
        </div>
      )}
    </div>
  );
}
