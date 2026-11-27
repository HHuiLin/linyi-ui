"use client";

import * as React from "react";
import { DynamicIsland, type DynamicIslandMode } from "./component";
import { cn } from "@/lib/cn";

export interface DynamicIslandDemoProps {
  mode?: DynamicIslandMode;
  compact?: boolean;
}

const MODES: { id: DynamicIslandMode; label: string }[] = [
  { id: "build", label: "构建任务" },
  { id: "audio", label: "音频播放" },
  { id: "sync", label: "云端同步" },
];

export function DynamicIslandDemo({
  mode = "build",
  compact = false,
}: DynamicIslandDemoProps) {
  const [localMode, setLocalMode] = React.useState<DynamicIslandMode>(mode);

  React.useEffect(() => {
    setLocalMode(mode);
  }, [mode]);

  if (compact) {
    return (
      <div className="flex w-full items-center justify-center py-2">
        <DynamicIsland mode={localMode} compact />
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5 py-4">
      <div className="inline-flex items-center gap-1 rounded-pill border border-line bg-well p-1">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setLocalMode(m.id)}
            className={cn(
              "cursor-pointer rounded-pill px-3 py-1 text-xs font-medium transition-colors",
              localMode === m.id
                ? "border border-line bg-surface text-fg shadow-panel"
                : "text-fg-muted hover:text-fg-secondary"
            )}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="flex min-h-[156px] w-full flex-col items-center justify-start rounded-panel border border-line bg-surface-2 px-4 py-6">
        <DynamicIsland mode={localMode} defaultOpen />
      </div>

      <p className="text-[11px] text-fg-muted">
        点击顶栏胶囊即可在紧凑状态与完整控制面板间平滑形变
      </p>
    </div>
  );
}
