"use client";

import { InkRing } from "./component";

export function InkRingDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center justify-center gap-6">
      <InkRing size={compact ? 36 : 44} />
      <InkRing size={compact ? 24 : 26} tone="light" />
    </div>
  );
}
