"use client";

import { ShaderBackground } from "./component";

export interface ShaderBackgroundDemoProps {
  speed?: number;
  density?: number;
  accent?: boolean;
  compact?: boolean;
}

export function ShaderBackgroundDemo({ speed = 0.35, density = 0.5, accent = true, compact = false }: ShaderBackgroundDemoProps) {
  return (
    <ShaderBackground
      speed={speed}
      density={density}
      accentAmount={accent ? 0.35 : 0}
      className={compact ? "h-40 w-full max-w-[260px] rounded-well border border-line" : "h-64 w-full max-w-md rounded-panel border border-line"}
    >
      <div className="flex h-full flex-col items-start justify-end gap-1.5 bg-gradient-to-t from-canvas/80 via-canvas/30 to-transparent p-5">
        <p className="font-kai text-xl text-fg">墨分五色</p>
        {!compact && <p className="max-w-[16rem] text-xs leading-relaxed text-fg-secondary">焦、浓、重、淡、清，在纸上慢慢晕开。</p>}
      </div>
    </ShaderBackground>
  );
}
