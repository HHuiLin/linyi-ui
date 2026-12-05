"use client";

import * as React from "react";
import { FaqSection } from "./component";

export function FaqSectionDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="w-full bg-canvas">
      <FaqSection
        description={compact ? null : undefined}
        searchable={!compact}
      />
    </div>
  );
}
