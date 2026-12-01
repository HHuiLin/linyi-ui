"use client";

import { InlayStele, type SteleFinish } from "./component";
import { useSyncedState } from "@/lib/use-synced-state";

export function InlaySteleDemo({
  finish: finishProp = "bronze",
  luster = 0.75,
  compact = false,
  onFinishChange,
}: {
  finish?: SteleFinish;
  luster?: number;
  compact?: boolean;
  onFinishChange?: (finish: SteleFinish) => void;
}) {
  const [finish, setFinish] = useSyncedState(finishProp);
  return (
    <InlayStele
      finish={finish}
      luster={luster}
      compact={compact}
      onFinishChange={(next) => {
        setFinish(next);
        onFinishChange?.(next);
      }}
    />
  );
}
