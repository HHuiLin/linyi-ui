"use client";

import * as React from "react";
import { RefreshButton } from "./component";

export interface RefreshButtonDemoProps {
  showLabel?: boolean;
  compact?: boolean;
}

export function RefreshButtonDemo({
  showLabel = true,
  compact = false,
}: RefreshButtonDemoProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <RefreshButton showLabel={showLabel} />
      {!compact ? <RefreshButton showLabel={false} /> : null}
    </div>
  );
}
