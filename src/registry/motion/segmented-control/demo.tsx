"use client";

import { useState } from "react";
import { SegmentedControl } from "./component";

const DEMO_OPTIONS = [
  { value: "all", label: "全部" },
  { value: "optics", label: "材质" },
  { value: "motion", label: "动效" },
  { value: "agents", label: "代理" },
];

export interface SegmentedControlDemoProps {
  pillRadius?: number;
  showDot?: boolean;
  compact?: boolean;
}

export function SegmentedControlDemo({
  pillRadius = 32,
  showDot = true,
  compact = false,
}: SegmentedControlDemoProps) {
  const [value, setValue] = useState("all");
  const activeIdx = Math.max(0, DEMO_OPTIONS.findIndex((o) => o.value === value));

  if (compact) {
    return (
      <div className="flex flex-col items-center justify-center px-2">
        <SegmentedControl
          options={DEMO_OPTIONS}
          value={value}
          onValueChange={setValue}
          pillRadius={pillRadius}
          showDot={showDot}
          size="sm"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 p-3">
      <SegmentedControl
        options={DEMO_OPTIONS}
        value={value}
        onValueChange={setValue}
        pillRadius={pillRadius}
        showDot={showDot}
        size="md"
      />
      <span className="font-mono-num text-[11px] text-fg-muted">
        {String(activeIdx + 1).padStart(2, "0")} / {DEMO_OPTIONS[activeIdx]?.label}
      </span>
    </div>
  );
}
