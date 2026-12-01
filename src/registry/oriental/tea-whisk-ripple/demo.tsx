"use client";

import { TeaWhiskRipple, type TeaBrewState } from "./component";
import { useSyncedState } from "@/lib/use-synced-state";

export function TeaWhiskRippleDemo({
  brew: brewProp = "foam",
  viscosity = 0.7,
  compact = false,
  onBrewChange,
}: {
  brew?: TeaBrewState;
  viscosity?: number;
  compact?: boolean;
  onBrewChange?: (brew: TeaBrewState) => void;
}) {
  const [brew, setBrew] = useSyncedState(brewProp);
  return (
    <TeaWhiskRipple
      brew={brew}
      viscosity={viscosity}
      compact={compact}
      onBrewChange={(next) => {
        setBrew(next);
        onBrewChange?.(next);
      }}
    />
  );
}
