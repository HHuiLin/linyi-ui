"use client";

import { useState } from "react";
import { ArcPicker, type ArcPickerOption } from "./component";

const SCHEDULE_STOPS: ArcPickerOption[] = [
  { value: "08", label: "08", display: "08:00", hint: "晨间同步" },
  { value: "11", label: "11", display: "11:00", hint: "日间例会" },
  { value: "14", label: "14", display: "14:00", hint: "深度专注" },
  { value: "18", label: "18", display: "18:00", hint: "晚间归档" },
  { value: "22", label: "22", display: "22:00", hint: "夜间静默" },
];

export interface ArcPickerDemoProps {
  compact?: boolean;
}

export function ArcPickerDemo({ compact = false }: ArcPickerDemoProps) {
  const [value, setValue] = useState("14");

  if (compact) {
    return (
      <div className="flex items-center justify-center">
        <ArcPicker
          options={SCHEDULE_STOPS.map(({ value: v, label, display }) => ({
            value: v,
            label,
            display,
          }))}
          value={value}
          onValueChange={setValue}
          radius={78}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 py-2">
      <ArcPicker
        options={SCHEDULE_STOPS}
        value={value}
        onValueChange={setValue}
        radius={104}
      />
      <span className="font-mono-num text-[11px] text-fg-muted">
        点击刻度或使用方向键调节时段
      </span>
    </div>
  );
}
