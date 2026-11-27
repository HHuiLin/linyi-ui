"use client";

import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
  type HoverCardContentProps,
} from "./component";

export interface HoverCardDemoProps {
  side?: HoverCardContentProps["side"];
  showArrow?: boolean;
  compact?: boolean;
}

export function HoverCardDemo({
  side = "bottom",
  showArrow = true,
  compact = false,
}: HoverCardDemoProps) {
  return (
    <div className="text-xs text-fg-secondary leading-relaxed">
      {!compact && <span>查看设计系统源码清单：</span>}
      <HoverCard>
        <HoverCardTrigger
          href="#linyi-theme"
          onClick={(e) => e.preventDefault()}
        >
          @linyi-ui/theme
        </HoverCardTrigger>
        <HoverCardContent
          side={side}
          showArrow={showArrow}
          size={compact ? "sm" : "md"}
        >
          <div className="flex items-start gap-3">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-well border border-line bg-well font-mono-num text-xs font-semibold text-fg">
              LY
            </span>
            <div className="min-w-0 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-fg truncate">
                  Linyi 语义主题包
                </p>
                <span className="rounded-badge border border-line bg-well px-1.5 py-0.5 font-mono-num text-[10px] text-fg-muted">
                  v2.0
                </span>
              </div>
              <p className="text-[11px] leading-relaxed text-fg-secondary">
                内置东方素宣、端砚黑漆与现代中性浅深 4 套预设，零站点全局污染。
              </p>
              <div className="flex items-center gap-3 pt-1 font-mono-num text-[10px] text-fg-muted">
                <span>4 套主题</span>
                <span>3 档密度</span>
                <span>8 色图表</span>
              </div>
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>
    </div>
  );
}
