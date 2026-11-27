"use client";

import { TeaWhiskRipple, type TeaBrewState } from "./component";

export function TeaWhiskRippleDemo({
  brew = "foam",
  viscosity = 0.7,
  compact = false,
}: {
  brew?: TeaBrewState;
  viscosity?: number;
  compact?: boolean;
}) {
  return <TeaWhiskRipple brew={brew} viscosity={viscosity} compact={compact} />;
}
