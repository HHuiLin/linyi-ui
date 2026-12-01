"use client";

import { BorderBeam } from "./component";

export interface BorderBeamDemoProps {
  size?: number;
  duration?: number;
  dual?: boolean;
  compact?: boolean;
}

export function BorderBeamDemo({ size = 72, duration = 6, dual = true, compact = false }: BorderBeamDemoProps) {
  return (
    <div className="relative w-full max-w-[320px] rounded-panel border border-line bg-surface p-5">
      <span className="font-mono-num text-[11px] text-fg-muted">Pro 全量</span>
      <p className="mt-1 text-2xl font-semibold tracking-tight text-fg">¥1,199</p>
      {!compact && <p className="mt-1 text-xs text-fg-secondary">全部区块、完整单页与整站模板，一次买断。</p>}
      <button type="button" className="ui-btn ui-btn-solid mt-4 h-control-md w-full rounded-[10px] text-xs">
        查看授权说明
      </button>
      <BorderBeam size={size} duration={duration} />
      {dual && <BorderBeam size={size} duration={duration} delay={duration / 2} colorTo="var(--chart-3)" />}
    </div>
  );
}
