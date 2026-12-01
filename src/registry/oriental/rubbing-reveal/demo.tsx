"use client";

import { RubbingReveal, type RubbingMethod } from "./component";
import { useSyncedState } from "@/lib/use-synced-state";

export function RubbingRevealDemo({
  method: methodProp = "wujin",
  brushSize = 38,
  compact = false,
  onMethodChange,
}: {
  method?: RubbingMethod;
  brushSize?: number;
  compact?: boolean;
  onMethodChange?: (method: RubbingMethod) => void;
}) {
  const [method, setMethod] = useSyncedState(methodProp);
  return (
    <RubbingReveal
      method={method}
      brushSize={brushSize}
      compact={compact}
      onMethodChange={(next) => {
        setMethod(next);
        onMethodChange?.(next);
      }}
    />
  );
}
