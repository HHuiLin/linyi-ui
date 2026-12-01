"use client";

import * as React from "react";
import { ScrollTextReveal } from "./component";

export interface ScrollTextRevealDemoProps {
  dimOpacity?: number;
  compact?: boolean;
}

const TEXT =
  "组件库的价值不在数量，而在每一个组件都经得起真实业务的检验：键盘能用，读屏能读，窄屏不溢出，动效只动该动的属性。";

export function ScrollTextRevealDemo({ dimOpacity = 0.18, compact = false }: ScrollTextRevealDemoProps) {
  const scroller = React.useRef<HTMLDivElement | null>(null);

  return (
    <div className="w-full max-w-[440px] space-y-1.5">
      <div
        ref={scroller}
        tabIndex={0}
        aria-label="滚动查看段落"
        className={`relative w-full overflow-y-auto rounded-well border border-line bg-surface px-6 outline-none focus-visible:ring-2 focus-visible:ring-accent ${compact ? "h-44" : "h-64"}`}
      >
        <div className={`flex items-end pb-4 text-[11px] text-fg-muted ${compact ? "h-40" : "h-60"}`}>向下滚动</div>
        <ScrollTextReveal container={scroller} dimOpacity={dimOpacity} className="text-xl font-semibold leading-relaxed tracking-tight">
          {TEXT}
        </ScrollTextReveal>
        <div className="h-48" />
      </div>
    </div>
  );
}
