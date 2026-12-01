"use client";

import { SilkBrocadeCard, type SilkFabric } from "./component";
import { useSyncedState } from "@/lib/use-synced-state";

export function SilkBrocadeCardDemo({
  fabric: fabricProp = "raw",
  anisotropy = 0.8,
  compact = false,
  onFabricChange,
}: {
  fabric?: SilkFabric;
  anisotropy?: number;
  compact?: boolean;
  onFabricChange?: (fabric: SilkFabric) => void;
}) {
  const [fabric, setFabric] = useSyncedState(fabricProp);
  return (
    <SilkBrocadeCard
      fabric={fabric}
      anisotropy={anisotropy}
      compact={compact}
      onFabricChange={(next) => {
        setFabric(next);
        onFabricChange?.(next);
      }}
    />
  );
}
