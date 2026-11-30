"use client";

import { LiquidGlassLens, type LensThemeMode } from "./component";

export interface LiquidGlassLensDemoProps {
  refract?: number;
  disp?: number;
  blur?: number;
  bezel?: number;
  merge?: boolean;
  compact?: boolean;
  stage?: boolean;
  forcedTheme?: LensThemeMode;
}

export function LiquidGlassLensDemo({
  refract = 0.85,
  disp = 0.75,
  blur = 0.12,
  bezel = 24,
  merge = true,
  compact = false,
  stage = false,
  forcedTheme,
}: LiquidGlassLensDemoProps) {
  if (compact) {
    return (
      <div className="w-full">
        <LiquidGlassLens
          refract={refract}
          dispersion={disp}
          blur={blur}
          bezel={bezel}
          merge={merge}
          height={stage ? 256 : 208}
          forcedTheme={forcedTheme}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl space-y-2.5">
      <LiquidGlassLens
        refract={refract}
        dispersion={disp}
        blur={blur}
        bezel={bezel}
        merge={merge}
        height={320}
        forcedTheme={forcedTheme}
      />
      <div className="flex items-center justify-between px-1 font-mono-num text-[11px] text-fg-muted">
        <span>拖动胶囊与圆球观察曲面折射与融合</span>
        <span>WebGL 1 · 60fps</span>
      </div>
    </div>
  );
}
