"use client";

import * as React from "react";
import {
  Calendar,
  addDays,
  formatDateISO,
  normalizeDate,
  type CalendarProps,
  type DateRange,
} from "./component";

export function CalendarDemo({
  mode = "range",
  weekStartsOn = 1,
  variant = "surface",
  compact = false,
}: {
  mode?: "single" | "range";
  weekStartsOn?: 0 | 1 | string;
  variant?: CalendarProps["variant"];
  compact?: boolean;
}) {
  const today = React.useMemo(() => normalizeDate(new Date()), []);
  const [singleDate, setSingleDate] = React.useState<Date | null>(today);
  const [range, setRange] = React.useState<DateRange>({
    from: addDays(today, -4),
    to: addDays(today, 2),
  });

  const normalizedWeekStart: 0 | 1 = Number(weekStartsOn) === 0 ? 0 : 1;

  return (
    <div className="flex flex-col items-center gap-2">
      <Calendar
        mode={mode}
        variant={variant}
        size={compact ? "sm" : "md"}
        weekStartsOn={normalizedWeekStart}
        value={singleDate}
        onValueChange={setSingleDate}
        rangeValue={range}
        onRangeValueChange={setRange}
        showTodayButton={!compact}
      />
      {!compact && (
        <p className="font-mono-num text-[11px] text-fg-muted">
          {mode === "single"
            ? `已选日期：${singleDate ? formatDateISO(singleDate) : "未选择"}`
            : `已选范围：${range.from ? formatDateISO(range.from) : "起"} ~ ${range.to ? formatDateISO(range.to) : "止"}`}
        </p>
      )}
    </div>
  );
}
