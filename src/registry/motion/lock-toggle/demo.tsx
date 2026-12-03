"use client";

import * as React from "react";
import { LockToggle } from "./component";

export interface LockToggleDemoProps {
  showLabel?: boolean;
  compact?: boolean;
}

export function LockToggleDemo({
  showLabel = true,
  compact = false,
}: LockToggleDemoProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <LockToggle
        defaultLocked
        showLabel={showLabel}
      />
      {!compact ? (
        <LockToggle
          defaultLocked={false}
          showLabel={false}
          label="画布图层锁定"
        />
      ) : null}
    </div>
  );
}
