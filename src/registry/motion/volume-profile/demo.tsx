"use client";

import * as React from "react";
import { VolumeProfile, type VolumeBin } from "./component";

/** 虚构标的的分价成交，确定性生成 */
function build(seed: number, center: number, count: number): VolumeBin[] {
  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  const step = 0.1;
  const base = 37.6;
  return Array.from({ length: count }, (_, i) => {
    const low = Math.round((base + i * step) * 100) / 100;
    const dist = Math.abs(i - center);
    return {
      id: `b${i}`,
      low,
      high: Math.round((low + step) * 100) / 100,
      volume: Math.round(900 + 26_000 * Math.exp(-(dist * dist) / 10) * (0.6 + rand() * 0.6) + rand() * 3000),
    };
  });
}

const DAYS = [build(3, 9, 16), build(8, 5, 16)];

export function VolumeProfileDemo({ valueArea = 0.7, compact = false }: { valueArea?: number; compact?: boolean }) {
  const [day, setDay] = React.useState(0);
  return (
    <div className={compact ? "w-full max-w-[300px]" : "w-full max-w-[420px]"}>
      <VolumeProfile
        title="青禾科技（虚构）· 分价成交"
        bins={compact ? DAYS[day].slice(3, 13) : DAYS[day]}
        valueArea={valueArea}
        rowHeight={compact ? 13 : 18}
      />
      {!compact && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={() => setDay((d) => (d + 1) % DAYS.length)}
            className="rounded-control border border-line bg-surface-2 px-3 py-1.5 text-xs text-fg-secondary transition-colors hover:text-fg touch-manipulation"
          >
            换一个交易日
          </button>
        </div>
      )}
    </div>
  );
}
