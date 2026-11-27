"use client";

import * as React from "react";
import {
  addDays,
  formatDateISO,
  normalizeDate,
  type DateRange,
} from "@/registry/ui/calendar/component";
import { DatePicker, type DatePickerProps } from "./component";

export function DatePickerDemo({
  mode = "range",
  size = "md",
  showPresets = true,
  disabled = false,
  compact = false,
}: {
  mode?: "single" | "range";
  size?: DatePickerProps["size"];
  showPresets?: boolean;
  disabled?: boolean;
  compact?: boolean;
}) {
  const today = React.useMemo(() => normalizeDate(new Date()), []);
  const [singleDate, setSingleDate] = React.useState<Date | null>(today);
  const [range, setRange] = React.useState<DateRange>({
    from: addDays(today, -6),
    to: today,
  });

  return (
    <div className={compact ? "w-full max-w-[260px]" : "w-full max-w-[320px]"}>
      <DatePicker
        mode={mode}
        size={size}
        showPresets={showPresets}
        disabled={disabled}
        value={singleDate}
        onValueChange={setSingleDate}
        rangeValue={range}
        onRangeValueChange={setRange}
      />
      {!compact && (
        <p className="mt-2 font-mono-num text-[11px] text-fg-muted">
          {mode === "single"
            ? `当前值：${singleDate ? formatDateISO(singleDate) : "未设置"}`
            : `当前区间：${range.from ? formatDateISO(range.from) : "—"} 至 ${range.to ? formatDateISO(range.to) : "—"}`}
        </p>
      )}
    </div>
  );
}
