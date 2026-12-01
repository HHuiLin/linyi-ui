"use client";

import { CopyButton } from "./component";

export interface CopyButtonDemoProps {
  showLabel?: boolean;
  compact?: boolean;
}

export function CopyButtonDemo({ showLabel = true, compact = false }: CopyButtonDemoProps) {
  const value = "lyui_demo_7Fq2c9Kx";
  return (
    <div className="flex items-center gap-3">
      <span className="font-mono-num text-xs text-fg-secondary">{value}</span>
      <CopyButton value={value} showLabel={showLabel && !compact} />
    </div>
  );
}
