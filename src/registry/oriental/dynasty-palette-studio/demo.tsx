"use client";

import { DynastyPaletteStudio, type DynastyKey } from "./component";
import { useSyncedState } from "@/lib/use-synced-state";

export function DynastyPaletteStudioDemo({
  dynasty: dynastyProp = "song",
  compact = false,
  onDynastyChange,
}: {
  dynasty?: DynastyKey;
  compact?: boolean;
  onDynastyChange?: (dynasty: DynastyKey) => void;
}) {
  const [dynasty, setDynasty] = useSyncedState(dynastyProp);
  return (
    <DynastyPaletteStudio
      dynasty={dynasty}
      compact={compact}
      onDynastyChange={(next) => {
        setDynasty(next);
        onDynastyChange?.(next);
      }}
    />
  );
}
