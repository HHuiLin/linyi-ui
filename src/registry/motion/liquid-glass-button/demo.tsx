"use client";

import { useState } from "react";
import { LiquidGlassButton, type LiquidGlassButtonVariant } from "./component";

export interface LiquidGlassButtonDemoProps {
  variant?: LiquidGlassButtonVariant;
  radius?: number;
  blur?: number;
  sheen?: boolean;
  compact?: boolean;
}

export function LiquidGlassButtonDemo({
  variant = "clear",
  radius = 32,
  blur = 2.5,
  sheen = true,
  compact = false,
}: LiquidGlassButtonDemoProps) {
  const [clicks, setClicks] = useState(0);

  if (compact) {
    return (
      <div className="relative w-full h-full min-h-[184px] flex flex-col justify-between p-4">
        <div className="absolute right-4 top-3 w-24 h-24 rounded-pill bg-accent blur-xl opacity-25 pointer-events-none" />

        <div className="relative z-10 flex flex-wrap items-center gap-2">
          <LiquidGlassButton variant="clear" size="sm" onClick={() => setClicks((c) => c + 1)}>
            <span>清透原玻</span>
          </LiquidGlassButton>
          <LiquidGlassButton variant="dark" size="sm" onClick={() => setClicks((c) => c + 1)}>
            <span>曜石暗玻</span>
          </LiquidGlassButton>
          <LiquidGlassButton variant="accent" size="sm" onClick={() => setClicks((c) => c + 1)}>
            <span>朱砂琉璃</span>
          </LiquidGlassButton>
        </div>

        <div className="relative z-10 flex items-center justify-between pt-3 border-t border-line">
          <LiquidGlassButton
            variant="clear"
            size="sm"
            radius={12}
            onClick={() => setClicks((c) => c + 1)}
          >
            <span>12px 圆角</span>
          </LiquidGlassButton>
          <span className="font-mono-num text-[11px] text-fg-muted">
            点击 {String(clicks).padStart(2, "0")}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col items-center justify-center gap-5 py-6 px-4 w-full max-w-md">
      <div
        className="w-full rounded-well p-8 relative overflow-hidden flex flex-col items-center justify-center gap-4 border border-line"
        style={{
          background:
            "repeating-linear-gradient(125deg, var(--bg-well) 0px, var(--bg-well) 10px, var(--bg-surface) 10px, var(--bg-surface) 20px)",
        }}
      >
        <div
          className="absolute inset-x-8 top-1/2 -translate-y-1/2 h-3 rounded-pill pointer-events-none opacity-75"
          style={{
            background: "linear-gradient(90deg, var(--accent), #2563EB, #10B981)",
          }}
        />

        <LiquidGlassButton
          variant={variant}
          size="lg"
          radius={radius}
          blur={blur}
          sheen={sheen}
          onClick={() => setClicks((c) => c + 1)}
        >
          <span>液态玻璃按钮</span>
          <span className="font-mono-num text-xs opacity-70">{String(clicks).padStart(2, "0")}</span>
        </LiquidGlassButton>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <LiquidGlassButton variant="clear" size="sm" onClick={() => setClicks((c) => c + 1)}>
          <span>清透原玻</span>
        </LiquidGlassButton>
        <LiquidGlassButton variant="dark" size="sm" onClick={() => setClicks((c) => c + 1)}>
          <span>曜石暗玻</span>
        </LiquidGlassButton>
        <LiquidGlassButton variant="accent" size="sm" onClick={() => setClicks((c) => c + 1)}>
          <span>朱砂琉璃</span>
        </LiquidGlassButton>
        <LiquidGlassButton variant="clear" size="sm" disabled>
          <span>禁用态</span>
        </LiquidGlassButton>
      </div>
    </div>
  );
}
