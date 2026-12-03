"use client";

import * as React from "react";
import { ReturnsCalendar, type ReturnsYear, type TrendColors } from "./component";

/** 虚构策略的回测收益，确定性生成；2022 年整体偏弱 */
function build(): ReturnsYear[] {
  let seed = 11;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  return [2021, 2022, 2023, 2024, 2025].map((year) => ({
    year,
    months: Array.from({ length: 12 }, () => {
      const drift = year === 2022 ? -1.1 : 0.9;
      return Math.round((drift + (rand() - 0.5) * 9) * 10) / 10;
    }),
  }));
}

const DATA = build();

export function ReturnsCalendarDemo({ trend = "red-up", compact = false }: { trend?: TrendColors; compact?: boolean }) {
  return (
    <div className={compact ? "w-full max-w-[340px]" : "w-full max-w-[640px]"}>
      <ReturnsCalendar title="示例策略月度收益" data={compact ? DATA.slice(-3) : DATA} trend={trend} />
    </div>
  );
}
