"use client";

import { CaissonCompass } from "./component";

export function CaissonCompassDemo({
  elevated = true,
  compact = false,
}: {
  elevated?: boolean;
  compact?: boolean;
}) {
  return <CaissonCompass elevated={elevated} compact={compact} />;
}
