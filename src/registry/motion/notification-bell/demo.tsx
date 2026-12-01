"use client";

import * as React from "react";
import { NotificationBell } from "./component";

export interface NotificationBellDemoProps {
  compact?: boolean;
}

export function NotificationBellDemo({ compact = false }: NotificationBellDemoProps) {
  const [count, setCount] = React.useState(compact ? 1 : 3);

  return (
    <div className="flex items-center gap-3">
      <NotificationBell count={count} onCountChange={setCount} />
      <button
        type="button"
        onClick={() => setCount((n) => n + 1)}
        className="inline-flex h-8 items-center rounded-pill border border-line bg-surface px-3 text-xs text-fg outline-none hover:bg-surface-hover focus-visible:ring-2 focus-visible:ring-accent/35"
      >
        增加一条
      </button>
    </div>
  );
}
