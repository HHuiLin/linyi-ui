"use client";

import * as React from "react";
import { StepsSection } from "./component";

export function StepsSectionDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="w-full bg-canvas">
      <StepsSection
        eyebrow="上手"
        title="三步把它用起来"
        description={compact ? undefined : "从安装到上线，每一步右边都有对应的样子。"}
      />
    </div>
  );
}
