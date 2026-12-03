"use client";

import * as React from "react";
import { TargetFanChart, type PricePoint, type PriceTarget, type TrendColors } from "./component";

/** 虚构标的近半年的收盘价，确定性生成 */
function build(): PricePoint[] {
  let s = 23;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  const start = Date.parse("2026-06-01T00:00:00Z");
  let price = 31.2;
  return Array.from({ length: 60 }, (_, i) => {
    price = Math.max(5, price * (1 + (rand() - 0.46) * 0.04));
    const d = new Date(start + i * 3 * 86_400_000);
    return { date: `${d.getUTCMonth() + 1} 月 ${d.getUTCDate()} 日`, price: Math.round(price * 100) / 100 };
  });
}

const HISTORY = build();
const NOW = HISTORY[HISTORY.length - 1].price;
const TARGETS: PriceTarget[] = [
  { key: "high", price: Math.round(NOW * 1.32 * 100) / 100, analysts: 4 },
  { key: "mean", price: Math.round(NOW * 1.12 * 100) / 100, analysts: 11 },
  { key: "low", price: Math.round(NOW * 0.86 * 100) / 100, analysts: 3 },
];

export function TargetFanChartDemo({ trend = "red-up", compact = false }: { trend?: TrendColors; compact?: boolean }) {
  return (
    <div className={compact ? "w-full max-w-[340px]" : "w-full max-w-[600px]"}>
      <TargetFanChart
        title="青禾科技（虚构）· 分析师目标价"
        history={HISTORY}
        targets={TARGETS}
        trend={trend}
        height={compact ? 160 : 240}
      />
    </div>
  );
}
