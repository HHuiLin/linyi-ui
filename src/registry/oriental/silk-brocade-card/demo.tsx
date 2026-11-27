"use client";

import { SilkBrocadeCard, type SilkFabric } from "./component";

export function SilkBrocadeCardDemo({
  fabric = "raw",
  anisotropy = 0.8,
  compact = false,
}: {
  fabric?: SilkFabric;
  anisotropy?: number;
  compact?: boolean;
}) {
  return <SilkBrocadeCard fabric={fabric} anisotropy={anisotropy} compact={compact} />;
}
