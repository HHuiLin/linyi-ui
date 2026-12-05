"use client";

import * as React from "react";
import { IntegrationsSection } from "./component";

export function IntegrationsSectionDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="w-full bg-canvas">
      <IntegrationsSection
        eyebrow="集成"
        title="和你已经在用的工具连起来"
        description={compact ? undefined : "点一下授权就能接上，数据只在你允许的范围里同步。"}
      />
    </div>
  );
}
