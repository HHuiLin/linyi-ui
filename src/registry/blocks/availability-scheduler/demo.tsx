"use client";

import * as React from "react";
import { AvailabilityScheduler, defaultWeek, type WeekAvailability } from "./component";

export interface AvailabilitySchedulerDemoProps {
  /** 时间选项间隔，分钟 */
  step?: string;
  compact?: boolean;
}

export function AvailabilitySchedulerDemo({ step = "30", compact = false }: AvailabilitySchedulerDemoProps) {
  const [saved, setSaved] = React.useState<WeekAvailability>(() => {
    const week = defaultWeek();
    week.wed = { enabled: true, ranges: [{ start: "09:00", end: "12:00" }, { start: "14:00", end: "18:00" }] };
    return week;
  });

  const days = Object.values(saved).filter((d) => d.enabled).length;

  return (
    <div className="w-full max-w-4xl">
      <AvailabilityScheduler defaultValue={saved} onChange={setSaved} step={Number(step)} showTimeline={!compact} />
      {!compact && <p className="mt-3 text-center text-xs text-fg-muted">已保存：一周 {days} 天可约</p>}
    </div>
  );
}
