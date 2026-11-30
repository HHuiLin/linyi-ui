"use client";

import { useState } from "react";
import { BeforeAfterSlider } from "./component";

export interface BeforeAfterSliderDemoProps {
  compact?: boolean;
  /** 首页舞台：组件铺满卡片，不再缩成小样 */
  stage?: boolean;
}

export function BeforeAfterSliderDemo({
  compact = false,
  stage = false,
}: BeforeAfterSliderDemoProps) {
  const [pos, setPos] = useState(52);

  const beforeSurface = (
    <div
      className="w-full h-full p-3.5 flex flex-col justify-end items-start text-white"
      style={{
        background: "linear-gradient(135deg, #4F46E5 0%, #9333EA 52%, #EC4899 100%)",
      }}
    >
      <div className="text-xs font-semibold">Default</div>
      <div className="font-mono-num text-[10px] opacity-80">Gradient</div>
    </div>
  );

  const afterSurface = (
    <div className="w-full h-full bg-surface text-fg p-3.5 flex flex-col justify-end items-end">
      <div className="text-xs font-semibold">Linyi UI</div>
      <div className="font-mono-num text-[10px] text-fg-muted">1px · 12px</div>
    </div>
  );

  if (compact) {
    return (
      <div className={stage ? "h-full w-full" : "w-full max-w-[244px]"}>
        <BeforeAfterSlider
          before={beforeSurface}
          after={afterSurface}
          beforeLabel="默认"
          afterLabel="精修"
          defaultPosition={52}
          className={stage ? "h-full min-h-[200px]" : "h-32"}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-md space-y-2.5">
      <BeforeAfterSlider
        before={beforeSurface}
        after={afterSurface}
        beforeLabel="默认"
        afterLabel="精修"
        defaultPosition={52}
        onPositionChange={setPos}
        className="h-52"
      />
      <div className="flex items-center justify-between px-1 font-mono-num text-[11px] text-fg-muted">
        <span>拖动或聚焦手柄后按方向键调节</span>
        <span>{Math.round(pos)}%</span>
      </div>
    </div>
  );
}
