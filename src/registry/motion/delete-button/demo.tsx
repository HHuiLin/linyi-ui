"use client";

import * as React from "react";
import { DeleteButton } from "./component";

export interface DeleteButtonDemoProps {
  compact?: boolean;
}

export function DeleteButtonDemo({
  compact = false,
}: DeleteButtonDemoProps) {
  const [count, setCount] = React.useState(0);

  return (
    <div className="flex flex-col items-center justify-center gap-2.5">
      <div className="flex items-center gap-3">
        <DeleteButton
          onDelete={() => {
            setCount((n) => n + 1);
          }}
        />
        {!compact && count > 0 ? (
          <span className="font-mono-num text-xs text-fg-muted">已执行 {count} 次</span>
        ) : null}
      </div>
    </div>
  );
}
