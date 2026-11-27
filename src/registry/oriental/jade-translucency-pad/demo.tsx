"use client";

import { JadeTranslucencyPad, type JadeVariety } from "./component";

export function JadeTranslucencyPadDemo({
  jade = "mutton",
  translucency = 0.8,
  compact = false,
}: {
  jade?: JadeVariety;
  translucency?: number;
  compact?: boolean;
}) {
  return <JadeTranslucencyPad jade={jade} translucency={translucency} compact={compact} />;
}
