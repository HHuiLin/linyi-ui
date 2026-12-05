"use client";

import * as React from "react";
import { NewsletterSection } from "./component";

export function NewsletterSectionDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="w-full bg-canvas">
      <NewsletterSection
        eyebrow="订阅"
        title="每周一封，只讲更新了什么"
        description={compact ? undefined : "新组件、修过的问题和下周计划，三分钟读完。"}
      />
    </div>
  );
}
