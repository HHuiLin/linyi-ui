"use client";

import * as React from "react";
import { StepsSection } from "./component";

export function StepsSectionDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="w-full bg-canvas">
      <StepsSection
        description={compact ? null : undefined}
      />
    </div>
  );
}
