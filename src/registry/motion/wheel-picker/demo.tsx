"use client";

import * as React from "react";
import { WheelPicker } from "./component";

const MONTHS = ["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"];

function daysIn(monthIndex: number, year: number) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export interface WheelPickerDemoProps {
  sound?: boolean;
  compact?: boolean;
}

export function WheelPickerDemo({ sound = false, compact = false }: WheelPickerDemoProps) {
  const [month, setMonth] = React.useState("六月");
  const [year, setYear] = React.useState("2004");
  const [day, setDay] = React.useState("9");
  const monthIndex = Math.max(0, MONTHS.indexOf(month));
  const dayCount = daysIn(monthIndex, Number(year));
  const days = Array.from({ length: dayCount }, (_, index) => String(index + 1));
  const years = React.useMemo(() => Array.from({ length: 40 }, (_, index) => String(1990 + index)), []);

  React.useEffect(() => {
    if (Number(day) > dayCount) setDay(String(dayCount));
  }, [day, dayCount]);

  if (compact) {
    return (
      <WheelPicker
        aria-label="月份"
        options={MONTHS}
        value={month}
        onValueChange={setMonth}
        visibleCount={5}
        className="w-28"
      />
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 py-2">
      <p className="text-xs text-fg-secondary">
        <span className="font-mono-num text-fg">
          {year} 年 {month} {day} 日
        </span>
      </p>
      <div className="flex items-stretch gap-1 rounded-well border border-line bg-canvas p-1.5">
        <WheelPicker
          aria-label="年"
          options={years}
          value={year}
          onValueChange={setYear}
          visibleCount={5}
          sound={sound}
          className="w-[4.5rem] border-0 bg-transparent"
        />
        <WheelPicker
          aria-label="月"
          options={MONTHS}
          value={month}
          onValueChange={setMonth}
          visibleCount={5}
          sound={sound}
          className="w-24 border-0 bg-transparent"
        />
        <WheelPicker
          aria-label="日"
          options={days}
          value={day}
          onValueChange={setDay}
          visibleCount={5}
          sound={sound}
          className="w-14 border-0 bg-transparent"
        />
      </div>
    </div>
  );
}
