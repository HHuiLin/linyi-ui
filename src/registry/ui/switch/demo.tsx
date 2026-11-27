"use client";

import { useState } from "react";
import { Switch, type SwitchProps } from "./component";

export interface SwitchDemoProps {
  size?: SwitchProps["size"];
  disabled?: boolean;
  compact?: boolean;
}

export function SwitchDemo({ size = "md", disabled = false, compact = false }: SwitchDemoProps) {
  const [glassEnabled, setGlassEnabled] = useState(true);
  const [motionEnabled, setMotionEnabled] = useState(false);

  if (compact) {
    return (
      <div className="flex items-center gap-3">
        <Switch
          size="md"
          checked={glassEnabled}
          onCheckedChange={setGlassEnabled}
          aria-label="光学折射开关"
        />
        <span className="font-mono-num text-xs text-fg-secondary">
          {glassEnabled ? "已开启" : "已关闭"}
        </span>
      </div>
    );
  }

  return (
    <div className="w-full max-w-xs space-y-2.5">
      <label className="flex items-center justify-between gap-3 rounded-well border border-line bg-surface px-3.5 py-2.5 cursor-pointer">
        <span className="text-xs font-medium text-fg">边缘菲涅尔高光</span>
        <Switch
          size={size}
          disabled={disabled}
          checked={glassEnabled}
          onCheckedChange={setGlassEnabled}
        />
      </label>

      <label className="flex items-center justify-between gap-3 rounded-well border border-line bg-surface px-3.5 py-2.5 cursor-pointer">
        <span className="text-xs font-medium text-fg">减弱动态效果</span>
        <Switch
          size={size}
          disabled={disabled}
          checked={motionEnabled}
          onCheckedChange={setMotionEnabled}
        />
      </label>
    </div>
  );
}
