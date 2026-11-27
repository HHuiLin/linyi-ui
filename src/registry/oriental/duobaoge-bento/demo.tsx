"use client";

import { DuobaogeBento, type CabinetTone } from "./component";

export function DuobaogeBentoDemo({
  cabinetTone = "xuan",
  compact = false,
}: {
  cabinetTone?: CabinetTone;
  compact?: boolean;
}) {
  return <DuobaogeBento cabinetTone={cabinetTone} compact={compact} />;
}
