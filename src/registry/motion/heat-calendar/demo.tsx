"use client";

import * as React from "react";
import { HeatCalendar, type HeatCalendarRecord } from "./component";

const END = "2026-11-29";

/** 确定性伪随机：服务端和客户端算出同一份演示数据 */
function buildRecords(weeks: number): HeatCalendarRecord[] {
  const out: HeatCalendarRecord[] = [];
  const end = Date.parse(`${END}T00:00:00Z`);
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = weeks * 7 - 1; i >= 0; i--) {
    const t = end - i * 86_400_000;
    const dow = new Date(t).getUTCDay();
    const weekend = dow === 0 || dow === 6;
    const r = rand();
    const count = r < (weekend ? 0.55 : 0.12) ? 0 : Math.round(r * (weekend ? 4 : 14));
    out.push({ date: new Date(t).toISOString().slice(0, 10), count });
  }
  return out;
}

const FULL = buildRecords(20);
const SHORT = FULL.slice(-12 * 7);

export function HeatCalendarDemo({
  colorIndex = 2,
  compact = false,
}: {
  colorIndex?: number;
  compact?: boolean;
}) {
  return (
    <HeatCalendar
      title="部署次数"
      records={compact ? SHORT : FULL}
      endDate={END}
      weeks={compact ? 12 : 20}
      colorIndex={colorIndex}
      unit="次"
    />
  );
}
