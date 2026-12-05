"use client";

import * as React from "react";
import { IntegrationsSection } from "./component";

export function IntegrationsSectionDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="w-full bg-canvas">
      <IntegrationsSection
        description={compact ? null : undefined}
      />
    </div>
  );
}
