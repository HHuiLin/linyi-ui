"use client";

import { InlayStele, type SteleFinish } from "./component";

export function InlaySteleDemo({
  finish = "bronze",
  luster = 0.75,
  compact = false,
}: {
  finish?: SteleFinish;
  luster?: number;
  compact?: boolean;
}) {
  return <InlayStele finish={finish} luster={luster} compact={compact} />;
}
