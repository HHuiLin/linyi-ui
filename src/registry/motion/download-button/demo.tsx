"use client";

import * as React from "react";
import { DownloadButton } from "./component";

export function DownloadButtonDemo({
  durationMs = 2000,
  compact = false,
}: {
  durationMs?: number;
  compact?: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-2.5">
      <DownloadButton
        durationMs={durationMs}
        label={compact ? "下载组件" : "下载组件源码"}
      />
      {!compact && (
        <span className="font-mono-num text-[11px] text-fg-muted">
          点击体验弹簧进度与合成音效
        </span>
      )}
    </div>
  );
}
