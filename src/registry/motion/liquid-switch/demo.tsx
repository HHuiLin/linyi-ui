"use client";

import { useState } from "react";
import { LiquidSwitch } from "./component";

export interface LiquidSwitchDemoProps {
  compact?: boolean;
}

export function LiquidSwitchDemo({ compact = false }: LiquidSwitchDemoProps) {
  const [on, setOn] = useState(true);
  const [compactOn, setCompactOn] = useState(false);

  if (compact) {
    return (
      <div className="flex items-center gap-3">
        <LiquidSwitch
          checked={on}
          onCheckedChange={setOn}
          label="液态弹性开关"
        />
        <span className="w-7 font-mono-num text-xs text-fg-secondary">
          {on ? "ON" : "OFF"}
        </span>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xs space-y-2.5">
      <label className="flex items-center justify-between gap-3 rounded-well border border-line bg-surface px-3.5 py-2.5 cursor-pointer">
        <span className="text-xs font-medium text-fg">边缘菲涅尔高光</span>
        <LiquidSwitch
          checked={on}
          onCheckedChange={setOn}
          label="边缘菲涅尔高光"
          size="md"
        />
      </label>

      <label className="flex items-center justify-between gap-3 rounded-well border border-line bg-surface px-3.5 py-2.5 cursor-pointer">
        <span className="text-xs font-medium text-fg">紧凑模式（小号）</span>
        <LiquidSwitch
          checked={compactOn}
          onCheckedChange={setCompactOn}
          label="紧凑模式"
          size="sm"
        />
      </label>

      <div className="flex items-center justify-between gap-3 rounded-well border border-line bg-surface-2 px-3.5 py-2.5 opacity-75">
        <span className="text-xs text-fg-muted">禁用态锁定</span>
        <LiquidSwitch
          defaultChecked
          disabled
          label="禁用态锁定"
          size="md"
        />
      </div>
    </div>
  );
}
