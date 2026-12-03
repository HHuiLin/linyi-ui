"use client";

import * as React from "react";
import { ConfettiBurst, confettiBurst } from "./component";

export interface ConfettiBurstDemoProps {
  count?: number;
  spread?: number;
  compact?: boolean;
}

export function ConfettiBurstDemo({
  count = 80,
  spread = 70,
  compact = false,
}: ConfettiBurstDemoProps) {
  const [launches, setLaunches] = React.useState(0);

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <ConfettiBurst
        count={count}
        spread={spread}
        onBurst={() => setLaunches((n) => n + 1)}
      />
      {!compact ? (
        <button
          type="button"
          onClick={(event) => {
            setLaunches((n) => n + 1);
            void confettiBurst({
              origin: event.currentTarget,
              count: Math.round(count * 0.75),
              spread: Math.min(140, spread + 20),
              angle: 90,
            });
          }}
          className="inline-flex h-control-md touch-manipulation items-center rounded-pill border border-line bg-surface px-3.5 text-xs font-medium text-fg transition-colors hover:bg-surface-hover"
        >
          命令式触发{launches > 0 ? ` (${launches})` : ""}
        </button>
      ) : null}
    </div>
  );
}
