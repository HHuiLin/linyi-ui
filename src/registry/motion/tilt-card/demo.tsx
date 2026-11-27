"use client";

import { TiltCard } from "./component";

export interface TiltCardDemoProps {
  maxTilt?: number;
  compact?: boolean;
}

export function TiltCardDemo({ maxTilt = 12, compact = false }: TiltCardDemoProps) {
  if (compact) {
    return (
      <TiltCard
        maxTilt={maxTilt}
        className="w-48 h-28 rounded-[16px] p-3.5 cursor-pointer"
      >
        <div className="flex h-full flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="h-2 w-2 rounded-full bg-accent" />
            <span className="font-mono-num text-[10px] text-fg-muted">
              ±{maxTilt}°
            </span>
          </div>
          <div>
            <div className="text-xs font-semibold text-fg">微倾斜卡片</div>
            <div className="font-mono-num text-[10px] text-fg-muted mt-0.5">
              1px 折射沿
            </div>
          </div>
        </div>
      </TiltCard>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <TiltCard
        maxTilt={maxTilt}
        className="w-72 h-44 p-5 cursor-pointer"
      >
        <div className="flex h-full flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-pill border border-line bg-surface-2 px-2.5 py-0.5 text-[10px] font-mono-num text-fg-secondary">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              M.13 · 光学卡片
            </span>
            <span className="font-mono-num text-[11px] text-fg-muted">
              ±{maxTilt}°
            </span>
          </div>

          <div className="space-y-1">
            <div className="text-sm font-semibold tracking-tight text-fg">
              低阻尼微倾斜卡片
            </div>
            <div className="text-xs text-fg-secondary">
              移动指针感受三维视角与顶部反光沿。
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-line pt-2.5 font-mono-num text-[10px] text-fg-muted">
            <span>PERSPECTIVE 720</span>
            <span className="text-accent">SPRING 260 / 24</span>
          </div>
        </div>
      </TiltCard>
    </div>
  );
}
