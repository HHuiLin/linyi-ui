"use client";

import { useState } from "react";
import { RangeSlider } from "./component";

export interface RangeSliderDemoProps {
  step?: number | string;
  showLabels?: boolean;
  compact?: boolean;
}

export function RangeSliderDemo({
  step = 10,
  showLabels = true,
  compact = false,
}: RangeSliderDemoProps) {
  const numericStep = Math.max(1, Number(step) || 10);
  const [value, setValue] = useState(60);

  if (compact) {
    return (
      <div className="w-full max-w-[224px]">
        <RangeSlider
          value={value}
          onValueChange={setValue}
          min={0}
          max={100}
          step={numericStep}
          showLabels={showLabels}
          label="折射"
          unit="%"
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm rounded-well border border-line bg-surface p-4 space-y-3">
      <RangeSlider
        value={value}
        onValueChange={setValue}
        min={0}
        max={100}
        step={numericStep}
        showLabels={showLabels}
        label="折射强度"
        unit="%"
      />

      <div className="flex items-center justify-between border-t border-line pt-2.5 text-[11px] text-fg-muted">
        <span className="font-mono-num">步长：{numericStep}%</span>
        <div className="flex items-center gap-1.5">
          {[20, 60, 100].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setValue(preset)}
              className="rounded-pill border border-line bg-surface-2 px-2 py-0.5 font-mono-num text-[10px] text-fg-secondary transition-colors hover:border-line-strong hover:text-fg cursor-pointer"
            >
              {preset}%
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
