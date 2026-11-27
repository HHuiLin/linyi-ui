"use client";

import * as React from "react";
import { HoldToConfirm } from "./component";

export function HoldToConfirmDemo({
  holdMs = 1100,
  tone = "danger",
  compact = false,
}: {
  holdMs?: number;
  tone?: "danger" | "solid";
  compact?: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-2.5">
      <HoldToConfirm
        holdMs={holdMs}
        tone={tone}
        label={compact ? "长按确认" : "长按删除工作区"}
      />
      {!compact && (
        <span className="font-mono-num text-[11px] text-fg-muted">
          按住 {(holdMs / 1000).toFixed(1)}s 触发，中途松手弹性取消
        </span>
      )}
    </div>
  );
}
