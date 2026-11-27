"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { LiquidGlassButton, type LiquidGlassButtonVariant } from "./component";

export interface LiquidGlassButtonDemoProps {
  variant?: LiquidGlassButtonVariant;
  radius?: number;
  blur?: number;
  sheen?: boolean;
  beam?: boolean;
  compact?: boolean;
}

export function LiquidGlassButtonDemo({
  variant = "accent",
  radius = 32,
  blur = 8,
  sheen = true,
  beam = true,
  compact = false,
}: LiquidGlassButtonDemoProps) {
  const [clicks, setClicks] = useState(0);

  if (compact) {
    return (
      <div className="relative w-full h-full min-h-[184px] flex flex-col justify-between p-4">
        <div className="relative z-10 flex flex-wrap items-center gap-2">
          <LiquidGlassButton variant="accent" size="sm" beam onClick={() => setClicks((c) => c + 1)}>
            <span>朱砂薄玻</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </LiquidGlassButton>
          <LiquidGlassButton variant="clear" size="sm" beam onClick={() => setClicks((c) => c + 1)}>
            <span>清透薄玻</span>
          </LiquidGlassButton>
          <LiquidGlassButton variant="dark" size="sm" onClick={() => setClicks((c) => c + 1)}>
            <span>曜石薄玻</span>
          </LiquidGlassButton>
        </div>

        <div className="relative z-10 flex items-center justify-between pt-3 border-t border-line">
          <LiquidGlassButton
            variant="clear"
            size="sm"
            radius={10}
            onClick={() => setClicks((c) => c + 1)}
          >
            <span>10px 圆角</span>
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
      <div className="w-full rounded-well p-8 relative overflow-hidden flex flex-col items-center justify-center gap-4 border border-line bg-surface">
        <LiquidGlassButton
          variant={variant}
          size="lg"
          radius={radius}
          blur={blur}
          sheen={sheen}
          beam={beam}
          onClick={() => setClicks((c) => c + 1)}
        >
          <span>主操作按钮</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </LiquidGlassButton>
        <span className="font-mono-num text-[11px] text-fg-muted">
          已触发 {String(clicks).padStart(2, "0")} 次
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <LiquidGlassButton variant="accent" size="sm" beam onClick={() => setClicks((c) => c + 1)}>
          <span>朱砂流光</span>
        </LiquidGlassButton>
        <LiquidGlassButton variant="clear" size="sm" beam onClick={() => setClicks((c) => c + 1)}>
          <span>清透流光</span>
        </LiquidGlassButton>
        <LiquidGlassButton variant="dark" size="sm" beam onClick={() => setClicks((c) => c + 1)}>
          <span>曜石流光</span>
        </LiquidGlassButton>
        <LiquidGlassButton variant="clear" size="sm" disabled>
          <span>禁用态</span>
        </LiquidGlassButton>
      </div>
    </div>
  );
}
