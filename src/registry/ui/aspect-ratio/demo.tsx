"use client";

import * as React from "react";
import { AspectRatio, AspectRatioImage } from "./component";

// verify-registry: allow-hex-start（演示图的山色与天色）
const PICTURE = `data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 1000'><rect width='1600' height='1000' fill='#E8EEF2'/><circle cx='1120' cy='290' r='86' fill='#C23B26'/><path d='M0 640 Q 330 380 690 560 T 1600 500 V 1000 H 0 Z' fill='#A9BCC8'/><path d='M0 820 Q 480 620 960 780 T 1600 740 V 1000 H 0 Z' fill='#46606E'/></svg>"
)}`;
// verify-registry: allow-hex-end

const RATIOS = [
  { label: "16:9", value: 16 / 9 },
  { label: "4:3", value: 4 / 3 },
  { label: "1:1", value: 1 },
  { label: "3:4", value: 3 / 4 },
];

export interface AspectRatioDemoProps {
  animated?: boolean;
  compact?: boolean;
}

export function AspectRatioDemo({ animated = true, compact = false }: AspectRatioDemoProps) {
  const [ratio, setRatio] = React.useState(RATIOS[0]);

  return (
    <div className={compact ? "w-full max-w-[220px]" : "flex w-full max-w-xs flex-col items-center gap-3"}>
      <div className={compact ? "w-full" : "flex h-64 w-full items-center justify-center"}>
        <AspectRatio
          ratio={ratio.value}
          animated={animated}
          // 演示区高 256px：按这个高度算宽度上限，竖幅不会顶出去
          style={compact ? undefined : { width: `min(100%, ${Math.round(256 * ratio.value)}px)` }}
        >
          <AspectRatioImage src={PICTURE} alt="雪后远山，朱砂色的太阳挂在右上" />
        </AspectRatio>
      </div>
      {!compact && (
        <div role="group" aria-label="画幅比例" className="flex gap-1 rounded-pill border border-line bg-well p-1">
          {RATIOS.map((item) => (
            <button
              key={item.label}
              type="button"
              aria-pressed={item.label === ratio.label}
              onClick={() => setRatio(item)}
              className="font-mono-num inline-flex h-7 cursor-pointer items-center rounded-pill px-2.5 text-xs text-fg-secondary outline-none transition-[color,background-color,transform] duration-150 hover:text-fg active:scale-[0.975] focus-visible:ring-2 focus-visible:ring-accent aria-pressed:bg-surface aria-pressed:text-fg aria-pressed:shadow-panel motion-reduce:transition-none"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
