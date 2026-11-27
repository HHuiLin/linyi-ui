"use client";

import { useState } from "react";
import { Stepper } from "./component";

export interface StepperDemoProps {
  compact?: boolean;
}

export function StepperDemo({ compact = false }: StepperDemoProps) {
  const [count, setCount] = useState(4);

  if (compact) {
    return (
      <Stepper
        value={count}
        onChange={setCount}
        min={0}
        max={10}
        step={1}
      />
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <Stepper
        value={count}
        onChange={setCount}
        min={0}
        max={10}
        step={1}
        label="副本数量"
      />

      <div className="flex items-center gap-1.5">
        {[
          { label: "下限 0", val: 0 },
          { label: "默认 4", val: 4 },
          { label: "上限 10", val: 10 },
        ].map((preset) => (
          <button
            key={preset.val}
            type="button"
            onClick={() => setCount(preset.val)}
            className="rounded-pill border border-line bg-surface px-2.5 py-1 font-mono-num text-[11px] text-fg-secondary transition-colors hover:border-line-strong hover:text-fg cursor-pointer"
          >
            {preset.label}
          </button>
        ))}
      </div>
    </div>
  );
}
