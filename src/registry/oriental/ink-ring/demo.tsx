"use client";

import { InkRing } from "./component";

export function InkRingDemo({ size = 44, compact = false }: { size?: number; compact?: boolean }) {
  return (
    <div className="flex items-center justify-center gap-6">
      <InkRing size={compact ? 36 : size} />
      <InkRing size={compact ? 24 : Math.round(size * 0.6)} tone="light" />
    </div>
  );
}
