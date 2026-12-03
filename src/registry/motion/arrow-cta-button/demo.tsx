"use client";

import { ArrowCtaButton } from "./component";

export interface ArrowCtaButtonDemoProps {
  size?: "md" | "lg";
  tone?: "ink" | "seal";
  compact?: boolean;
}

export function ArrowCtaButtonDemo({ size = "lg", tone = "ink", compact = false }: ArrowCtaButtonDemoProps) {
  return (
    <div className="flex flex-col items-center gap-4">
      <ArrowCtaButton size={compact ? "md" : size} tone={tone}>
        预约演示
      </ArrowCtaButton>
      {!compact ? (
        <ArrowCtaButton size="md" tone={tone === "ink" ? "seal" : "ink"} render={<a href="#arrow-cta-button" />}>
          查看组件文档
        </ArrowCtaButton>
      ) : null}
    </div>
  );
}
