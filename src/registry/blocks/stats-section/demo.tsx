"use client";

import * as React from "react";
import { StatsSection } from "./component";

export function StatsSectionDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="w-full bg-canvas">
      <StatsSection
        description={compact ? null : undefined}
        asOf="2026-11-30"
      />
    </div>
  );
}
