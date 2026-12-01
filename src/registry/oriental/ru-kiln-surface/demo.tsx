"use client";

import { RuKilnSurface, type SongKilnPreset } from "./component";
import { useSyncedState } from "@/lib/use-synced-state";

export function RuKilnSurfaceDemo({
  kiln: kilnProp = "ru",
  sheen = 0.7,
  mineral = 0.18,
  compact = false,
  onKilnChange,
}: {
  kiln?: SongKilnPreset;
  sheen?: number;
  mineral?: number;
  compact?: boolean;
  onKilnChange?: (kiln: SongKilnPreset) => void;
}) {
  const [kiln, setKiln] = useSyncedState(kilnProp);
  return (
    <RuKilnSurface
      kiln={kiln}
      sheen={sheen}
      mineral={mineral}
      compact={compact}
      onKilnChange={(next) => {
        setKiln(next);
        onKilnChange?.(next);
      }}
    />
  );
}
