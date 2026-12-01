"use client";

import * as React from "react";
import { CATALOG_ITEMS } from "@/data/catalog";
import { HeroSplit, type HeroSplitStat } from "./component";

export function HeroSplitDemo({ compact = false }: { compact?: boolean }) {
  const total = String(CATALOG_ITEMS.length);
  const stats = React.useMemo<HeroSplitStat[]>(
    () => [
      { value: total, label: "独立源码" },
      { value: "0", label: "运行时锁定" },
      { value: "MIT", label: "基础开源" },
    ],
    [total]
  );
  return <HeroSplit compact={compact} badge={`v2.6 · ${total} 个源码组件`} stats={stats} />;
}
