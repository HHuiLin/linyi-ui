"use client";

import * as React from "react";
import { SecuritySection } from "./component";

export function SecuritySectionDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="w-full bg-canvas">
      <SecuritySection
        eyebrow="安全"
        title="数据放在这里，怎么被保护"
        description={compact ? undefined : "下面是我们每天在做的几件事，细节写在白皮书里。"}
      />
    </div>
  );
}
