"use client";

import * as React from "react";
import { SecuritySection } from "./component";

export function SecuritySectionDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="w-full bg-canvas">
      <SecuritySection
        description={compact ? null : undefined}
      />
    </div>
  );
}
