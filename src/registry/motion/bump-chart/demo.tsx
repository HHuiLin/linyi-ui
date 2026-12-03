"use client";

import * as React from "react";
import { BumpChart, type BumpSeries } from "./component";

const PERIODS = ["第 1 周", "第 2 周", "第 3 周", "第 4 周", "第 5 周", "第 6 周"];

const BATCHES: BumpSeries[][] = [
  [
    { key: "a", label: "青竹笔记", colorIndex: 1, ranks: [3, 2, 1, 1, 2, 1] },
    { key: "b", label: "听潮音乐", colorIndex: 3, ranks: [1, 1, 2, 3, 3, 4] },
    { key: "c", label: "云雀地图", colorIndex: 2, ranks: [2, 3, 3, 2, 1, 2] },
    { key: "d", label: "拾光相册", colorIndex: 4, ranks: [5, 4, 4, null, 5, 3] },
    { key: "e", label: "远山天气", colorIndex: 5, ranks: [4, 5, 5, 4, 4, 5] },
  ],
  [
    { key: "a", label: "青竹笔记", colorIndex: 1, ranks: [2, 1, 1, 2, 3, 3] },
    { key: "b", label: "听潮音乐", colorIndex: 3, ranks: [1, 2, 3, 1, 1, 1] },
    { key: "c", label: "云雀地图", colorIndex: 2, ranks: [3, 3, 2, 3, 2, 2] },
    { key: "d", label: "拾光相册", colorIndex: 4, ranks: [4, 5, 4, 5, 4, 4] },
    { key: "e", label: "远山天气", colorIndex: 5, ranks: [5, 4, 5, 4, 5, 5] },
  ],
];

export function BumpChartDemo({ compact = false }: { compact?: boolean }) {
  const [batch, setBatch] = React.useState(0);
  return (
    <div className={compact ? "w-full max-w-[340px]" : "w-full max-w-[580px]"}>
      <BumpChart
        title="效率类应用周榜"
        subtitle={compact ? undefined : "悬停一条线单独看，点击钉住，方向键逐周读名次"}
        periods={PERIODS}
        series={BATCHES[batch]}
        rowHeight={compact ? 26 : 34}
      />
      {!compact && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={() => setBatch((b) => (b + 1) % BATCHES.length)}
            className="rounded-control border border-line bg-surface-2 px-3 py-1.5 text-xs text-fg-secondary transition-colors hover:text-fg touch-manipulation"
          >
            换一个榜单
          </button>
        </div>
      )}
    </div>
  );
}
