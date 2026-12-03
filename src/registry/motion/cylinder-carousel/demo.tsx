"use client";

import * as React from "react";
import { CylinderCarousel, type CylinderCarouselItem } from "./component";

const WARES = [
  { name: "汝窑天青", note: "宋 · 洗" },
  { name: "钧窑月白", note: "宋 · 盘" },
  { name: "建窑兔毫", note: "宋 · 盏" },
  { name: "定窑白瓷", note: "宋 · 碗" },
  { name: "龙泉梅子青", note: "南宋 · 瓶" },
  { name: "景德青白", note: "元 · 壶" },
  { name: "宜兴紫砂", note: "明 · 壶" },
  { name: "德化白瓷", note: "明 · 像" },
];

function Card({ name, note, tone }: { name: string; note: string; tone: number }) {
  return (
    <div className="flex h-full w-full flex-col justify-between overflow-hidden rounded-well border border-line bg-surface p-3 shadow-panel">
      <div
        aria-hidden="true"
        className="h-[58%] w-full rounded-[8px]"
        style={{ background: `linear-gradient(160deg, var(--chart-${tone}), color-mix(in oklab, var(--chart-${tone}) 55%, var(--bg-surface)))` }}
      />
      <div>
        <p className="font-kai text-sm text-fg">{name}</p>
        <p className="mt-0.5 text-[11px] text-fg-muted">{note}</p>
      </div>
    </div>
  );
}

const ITEMS: CylinderCarouselItem[] = WARES.map((ware, i) => ({
  id: ware.name,
  label: ware.name,
  content: <Card name={ware.name} note={ware.note} tone={(i % 8) + 1} />,
}));

export interface CylinderCarouselDemoProps {
  side?: "outside" | "inside";
  autoPlay?: boolean;
  compact?: boolean;
}

export function CylinderCarouselDemo({ side = "outside", autoPlay = true, compact = false }: CylinderCarouselDemoProps) {
  const [index, setIndex] = React.useState(0);
  return (
    <div className={compact ? "w-full max-w-[260px]" : "w-full max-w-md space-y-2"}>
      <CylinderCarousel
        aria-label="宋元明瓷器"
        items={ITEMS}
        onIndexChange={setIndex}
        side={side}
        autoPlay={autoPlay}
        itemWidth={compact ? 110 : 136}
        itemHeight={compact ? 140 : 172}
      />
      {!compact && (
        <p className="text-center text-xs text-fg-secondary">
          当前：<span className="text-fg">{WARES[index].name}</span>
          <span className="ml-2 text-fg-muted">拖动、横向滚动或方向键</span>
        </p>
      )}
    </div>
  );
}
