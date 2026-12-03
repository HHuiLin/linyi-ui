"use client";

import * as React from "react";
import { RotateCcw } from "lucide-react";
import { QrCode, type QrCodeAnimation } from "./component";

export interface QrCodeDemoProps {
  animation?: QrCodeAnimation;
  seal?: boolean;
  compact?: boolean;
}

export function QrCodeDemo({ animation = "ripple", seal = true, compact = false }: QrCodeDemoProps) {
  const [shown, setShown] = React.useState(true);
  const [replay, setReplay] = React.useState(0);

  if (compact) {
    return <QrCode value="https://linyiui.cn/components" size={132} animation={animation} finderTone={seal ? "seal" : "ink"} label="组件目录的二维码" />;
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <QrCode
        value="https://linyiui.cn/components"
        size={184}
        shown={shown}
        animation={animation}
        finderTone={seal ? "seal" : "ink"}
        replayKey={replay}
        label="组件目录的二维码"
      />
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-pressed={shown}
          onClick={() => setShown((v) => !v)}
          className="inline-flex h-8 cursor-pointer items-center rounded-pill border border-line bg-surface px-3 text-xs text-fg-secondary outline-none transition-[color,transform] duration-150 hover:text-fg active:scale-[0.975] focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none"
        >
          {shown ? "收起" : "显示"}
        </button>
        <button
          type="button"
          disabled={!shown}
          onClick={() => setReplay((n) => n + 1)}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-pill border border-line bg-surface px-3 text-xs text-fg-secondary outline-none transition-[color,transform] duration-150 hover:text-fg active:scale-[0.975] focus-visible:ring-2 focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-40 motion-reduce:transition-none"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          重播
        </button>
      </div>
    </div>
  );
}
