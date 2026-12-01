"use client";

import { JadeTranslucencyPad, type JadeVariety } from "./component";
import { useSyncedState } from "@/lib/use-synced-state";

export function JadeTranslucencyPadDemo({
  jade: jadeProp = "mutton",
  translucency = 0.8,
  compact = false,
  onJadeChange,
}: {
  jade?: JadeVariety;
  translucency?: number;
  compact?: boolean;
  onJadeChange?: (jade: JadeVariety) => void;
}) {
  const [jade, setJade] = useSyncedState(jadeProp);
  return (
    <JadeTranslucencyPad
      jade={jade}
      translucency={translucency}
      compact={compact}
      onJadeChange={(next) => {
        setJade(next);
        onJadeChange?.(next);
      }}
    />
  );
}
