"use client";

import * as React from "react";
import { StatsSection } from "./component";

export function StatsSectionDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="w-full bg-canvas">
      <StatsSection
        eyebrow="数据"
        title="每天都在被用起来"
        description={compact ? undefined : "数字来自产品后台，按月更新，口径写在每张卡片下面。"}
        asOf="2026-11-30"
      />
    </div>
  );
}
