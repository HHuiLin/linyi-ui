"use client";

import { useState } from "react";
import { Slider } from "./component";

export interface SliderDemoProps {
  range?: boolean;
  showTicks?: boolean;
  disabled?: boolean;
  compact?: boolean;
}

export function SliderDemo({
  range = false,
  showTicks = true,
  disabled = false,
  compact = false,
}: SliderDemoProps) {
  const [single, setSingle] = useState(64);
  const [bounds, setBounds] = useState<number[]>([24, 78]);

  if (compact) {
    return (
      <div className="w-full max-w-[220px] px-1">
        <Slider
          label="折射率"
          unit="%"
          showValue
          showTicks
          min={0}
          max={100}
          value={single}
          onValueChange={(v) => setSingle(Array.isArray(v) ? v[0] : v)}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm rounded-well border border-line bg-surface p-5 space-y-4">
      {range ? (
        <Slider
          label="响应区间"
          unit="ms"
          showValue
          showTicks={showTicks}
          disabled={disabled}
          min={0}
          max={100}
          step={2}
          value={bounds}
          onValueChange={(v) => setBounds(Array.isArray(v) ? [...v] : [v, bounds[1]])}
        />
      ) : (
        <Slider
          label="边缘色散"
          unit="%"
          showValue
          showTicks={showTicks}
          disabled={disabled}
          min={0}
          max={100}
          step={1}
          value={single}
          onValueChange={(v) => setSingle(Array.isArray(v) ? v[0] : v)}
        />
      )}
    </div>
  );
}
