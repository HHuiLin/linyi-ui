"use client";

import * as React from "react";
import { FaqSection } from "./component";

export function FaqSectionDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="w-full bg-canvas">
      <FaqSection
        eyebrow="常见问题"
        title="购买前常问的几件事"
        description={compact ? undefined : "付款、授权和使用上的问题都在这里，找不到可以直接联系我们。"}
        searchable={!compact}
      />
    </div>
  );
}
