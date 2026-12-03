"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { ClickBurst } from "./component";

export interface ClickBurstDemoProps {
  origin?: "pointer" | "center";
  radius?: number;
  compact?: boolean;
}

export function ClickBurstDemo({
  origin = "pointer",
  radius = 34,
  compact = false,
}: ClickBurstDemoProps) {
  const [done, setDone] = React.useState(false);

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {/* 仅从未完成切换到完成时触发爆点 */}
      <ClickBurst enabled={!done} origin={origin} radius={radius}>
        <button
          type="button"
          aria-pressed={done}
          onClick={() => setDone((prev) => !prev)}
          className={cn(
            "inline-flex h-control-md touch-manipulation items-center gap-2 rounded-pill border px-3.5 text-xs font-medium transition-colors",
            done
              ? "border-success-border bg-success-soft text-success"
              : "border-line bg-surface text-fg hover:bg-surface-hover"
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex size-4 items-center justify-center rounded-full border transition-colors",
              done ? "border-success bg-success text-surface" : "border-line-strong"
            )}
          >
            {done ? <Check className="size-3" /> : null}
          </span>
          <span>{done ? "已完成任务" : "标记完成"}</span>
        </button>
      </ClickBurst>

      {!compact ? (
        <ClickBurst origin={origin} radius={radius}>
          <button
            type="button"
            className="inline-flex h-control-md touch-manipulation items-center rounded-pill border border-line bg-surface px-3.5 text-xs font-medium text-fg-secondary transition-colors hover:bg-surface-hover hover:text-fg"
          >
            每次点击起爆
          </button>
        </ClickBurst>
      ) : null}
    </div>
  );
}
