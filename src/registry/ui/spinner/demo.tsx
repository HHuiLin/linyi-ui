"use client";

import { Spinner } from "./component";
import { Button } from "@/registry/ui/button/component";

export interface SpinnerDemoProps {
  variant?: "ring" | "dots" | "bars" | "pulse";
  decorative?: boolean;
  compact?: boolean;
}

export function SpinnerDemo({
  variant = "ring",
  decorative = false,
  compact = false,
}: SpinnerDemoProps) {
  if (compact) {
    return <Spinner variant={variant} />;
  }

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      <div className="flex items-center gap-5">
        <span className="flex flex-col items-center gap-1.5 text-[11px] text-fg-muted">
          <Spinner variant="ring" decorative={decorative} />
          圆环
        </span>
        <span className="flex flex-col items-center gap-1.5 text-[11px] text-fg-muted">
          <Spinner variant="dots" decorative={decorative} />
          三点
        </span>
        <span className="flex flex-col items-center gap-1.5 text-[11px] text-fg-muted">
          <Spinner variant="bars" decorative={decorative} />
          律动
        </span>
        <span className="flex flex-col items-center gap-1.5 text-[11px] text-fg-muted">
          <Spinner variant="pulse" decorative={decorative} />
          波纹
        </span>
      </div>
      <Button variant="surface">
        <Spinner variant={variant} decorative />
        保存中
      </Button>
    </div>
  );
}
