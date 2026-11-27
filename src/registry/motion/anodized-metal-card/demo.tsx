"use client";

import { useState } from "react";
import { AnodizedMetalCard } from "./component";

export interface AnodizedMetalCardDemoProps {
  tilt?: number;
  sheen?: number;
  compact?: boolean;
}

export function AnodizedMetalCardDemo({
  tilt = 10,
  sheen = 0.8,
  compact = false,
}: AnodizedMetalCardDemoProps) {
  const [flipped, setFlipped] = useState(false);

  if (compact) {
    return (
      <div className="w-full flex items-center justify-center px-2">
        <AnodizedMetalCard
          maxTilt={tilt}
          sheenOpacity={sheen}
          className="w-[232px] sm:w-[232px]"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 py-4">
      <AnodizedMetalCard
        maxTilt={tilt}
        sheenOpacity={sheen}
        flipped={flipped}
        onFlippedChange={setFlipped}
      />
      <span className="font-mono-num text-[11px] text-fg-muted">
        {flipped ? "背面参数视图 · 点击或按回车翻回" : "移动指针查看光泽 · 点击或按回车翻转"}
      </span>
    </div>
  );
}
