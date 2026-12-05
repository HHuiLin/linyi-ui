"use client";

import * as React from "react";
import { TeamSection } from "./component";

export function TeamSectionDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="w-full bg-canvas">
      <TeamSection
        description={compact ? null : undefined}
      />
    </div>
  );
}
