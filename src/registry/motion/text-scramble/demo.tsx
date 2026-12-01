"use client";

import * as React from "react";
import { RotateCcw } from "lucide-react";
import { TextScramble, type TextScrambleHandle, type TextScrambleProps } from "./component";

export interface TextScrambleDemoProps {
  trigger?: TextScrambleProps["trigger"];
  duration?: number;
  compact?: boolean;
}

export function TextScrambleDemo({ trigger = "hover", duration = 800, compact = false }: TextScrambleDemoProps) {
  const ref = React.useRef<TextScrambleHandle>(null);
  const [count, setCount] = React.useState(0);

  return (
    <div className="flex flex-col items-center gap-3">
      <TextScramble
        key={trigger}
        ref={ref}
        trigger={trigger}
        duration={duration}
        tabIndex={trigger === "hover" ? 0 : undefined}
        onScrambleComplete={() => setCount((n) => n + 1)}
        className="rounded-[8px] px-2 py-1 text-xl tracking-wider text-fg outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        DEPLOY 2026.12
      </TextScramble>
      {!compact && (
        <div className="flex items-center gap-2 text-[11px] text-fg-muted">
          <span>{trigger === "hover" ? "悬停或聚焦文字触发" : trigger === "mount" ? "挂载时播放一次" : "点击按钮触发"}</span>
          <button
            type="button"
            onClick={() => ref.current?.scramble()}
            className="ui-btn ui-btn-default h-control-sm rounded-[8px] px-2.5 text-[11px]"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            重播
          </button>
          <span className="font-mono-num">已完成 {count} 次</span>
        </div>
      )}
    </div>
  );
}
