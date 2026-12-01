"use client";

import * as React from "react";
import { TokenUsageMeter, type TokenUsageMeterProps } from "./component";

export interface TokenUsageMeterDemoProps {
  variant?: TokenUsageMeterProps["variant"];
  usage?: number;
  compact?: boolean;
}

export function TokenUsageMeterDemo({ variant = "bar", usage = 62, compact = false }: TokenUsageMeterDemoProps) {
  const limit = 200_000;
  const used = Math.round((limit * usage) / 100);
  const breakdown = React.useMemo(
    () => ({ input: Math.round(used * 0.58), output: Math.round(used * 0.17), cached: Math.round(used * 0.25) }),
    [used]
  );

  return (
    <div className={variant === "bar" ? "w-full max-w-[360px]" : undefined}>
      <TokenUsageMeter
        variant={variant}
        used={used}
        limit={limit}
        breakdown={compact ? undefined : breakdown}
        estimatedCost={compact ? undefined : used * 0.000021}
      />
    </div>
  );
}
