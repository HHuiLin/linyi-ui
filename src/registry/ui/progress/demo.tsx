"use client";

import { useState } from "react";
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
  type ProgressIndicatorProps,
  type ProgressTrackProps,
} from "./component";

export interface ProgressDemoProps {
  value?: number;
  tone?: ProgressIndicatorProps["tone"];
  size?: ProgressTrackProps["size"];
  indeterminate?: boolean;
  compact?: boolean;
}

export function ProgressDemo({
  value = 65,
  tone = "accent",
  size = "md",
  indeterminate = false,
  compact = false,
}: ProgressDemoProps) {
  const [stepOffset, setStepOffset] = useState(0);
  const current = Math.min(100, Math.max(0, value + stepOffset));

  if (compact) {
    return (
      <div className="w-full max-w-[220px]">
        <Progress value={68}>
          <div className="flex items-center justify-between">
            <ProgressLabel>构建同步</ProgressLabel>
            <ProgressValue />
          </div>
          <ProgressTrack size="sm">
            <ProgressIndicator tone="accent" />
          </ProgressTrack>
        </Progress>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm space-y-3">
      <Progress value={indeterminate ? null : current}>
        <div className="flex items-center justify-between">
          <ProgressLabel>
            {indeterminate ? "正在读取远端索引..." : "源码清单导出进度"}
          </ProgressLabel>
          {!indeterminate && <ProgressValue />}
        </div>
        <ProgressTrack size={size}>
          <ProgressIndicator tone={tone} />
        </ProgressTrack>
      </Progress>

      {!indeterminate && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStepOffset((prev) => prev - 15)}
            className="ui-btn ui-btn-default h-7 rounded-[7px] px-2.5 text-[11px]"
          >
            -15%
          </button>
          <button
            type="button"
            onClick={() => setStepOffset((prev) => prev + 15)}
            className="ui-btn ui-btn-default h-7 rounded-[7px] px-2.5 text-[11px]"
          >
            +15%
          </button>
          <button
            type="button"
            onClick={() => setStepOffset(0)}
            className="ui-btn ui-btn-ghost h-7 rounded-[7px] px-2.5 text-[11px]"
          >
            重置
          </button>
        </div>
      )}
    </div>
  );
}
