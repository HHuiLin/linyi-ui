"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { StatusIcon, type StatusIconState } from "./component";

export interface StatusIconDemoProps {
  live?: boolean;
  compact?: boolean;
}

const STATES: { id: StatusIconState; label: string }[] = [
  { id: "idle", label: "空闲" },
  { id: "syncing", label: "同步中" },
  { id: "success", label: "成功" },
  { id: "warning", label: "警告" },
  { id: "error", label: "错误" },
];

export function StatusIconDemo({
  live = false,
  compact = false,
}: StatusIconDemoProps) {
  const [status, setStatus] = React.useState<StatusIconState>("syncing");

  const cycleNext = () => {
    const idx = STATES.findIndex((s) => s.id === status);
    setStatus(STATES[(idx + 1) % STATES.length].id);
  };

  if (compact) {
    return (
      <div className="flex items-center justify-center gap-3">
        <StatusIcon status={status} size={22} live={live} />
        <button
          type="button"
          onClick={cycleNext}
          className="rounded-pill border border-line bg-surface px-2.5 py-1 text-xs text-fg transition-colors hover:bg-surface-hover"
        >
          {STATES.find((s) => s.id === status)?.label} · 切换
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-3 rounded-panel border border-line bg-surface px-4 py-3">
        <StatusIcon status={status} size={24} live={live} />
        <span className="min-w-[4em] text-xs font-medium text-fg">
          {STATES.find((s) => s.id === status)?.label}
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-1.5" role="group" aria-label="切换演示状态">
        {STATES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setStatus(item.id)}
            aria-pressed={status === item.id}
            className={cn(
              "rounded-pill border px-2.5 py-1 text-xs transition-colors",
              status === item.id
                ? "border-accent-border bg-accent-soft text-accent"
                : "border-line bg-surface text-fg-secondary hover:bg-surface-hover hover:text-fg"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
