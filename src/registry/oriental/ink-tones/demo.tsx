"use client";

import { InkTones } from "./component";

export function InkTonesDemo({ specimen = true, compact = false }: { specimen?: boolean; compact?: boolean }) {
  return <InkTones showSpecimen={specimen} compact={compact} />;
}
