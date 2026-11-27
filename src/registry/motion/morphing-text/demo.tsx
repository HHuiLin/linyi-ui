"use client";

import * as React from "react";
import { MorphingText } from "./component";
import { playSound } from "@/lib/sound";

const PHRASES = ["Continue", "Confirming", "Confirmed", "Completed"];

export function MorphingTextDemo({
  autoPlay = false,
  compact = false,
}: {
  autoPlay?: boolean;
  compact?: boolean;
}) {
  const [idx, setIdx] = React.useState(0);

  React.useEffect(() => {
    if (!autoPlay) return;
    const t = setInterval(() => {
      setIdx((i) => (i + 1) % PHRASES.length);
    }, 1800);
    return () => clearInterval(t);
  }, [autoPlay]);

  const cycle = () => {
    playSound("tap", { pitch: 0.96 + (idx % 4) * 0.06, volume: 0.5 });
    setIdx((i) => (i + 1) % PHRASES.length);
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={cycle}
        className="ui-btn ui-btn-solid h-10 min-w-[144px] px-5 text-sm font-medium tracking-tight"
      >
        <MorphingText text={PHRASES[idx]} />
      </button>
      {!compact && (
        <span className="font-mono-num text-[11px] text-fg-muted">
          点击按钮查看共享字母位移动画
        </span>
      )}
    </div>
  );
}
