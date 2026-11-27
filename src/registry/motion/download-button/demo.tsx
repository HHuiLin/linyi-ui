"use client";

import * as React from "react";
import { DownloadButton } from "./component";

export function DownloadButtonDemo({
  sound = true,
  durationMs = 2000,
  compact = false,
}: {
  sound?: boolean;
  durationMs?: number;
  compact?: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-2.5">
      <DownloadButton
        sound={sound}
        durationMs={durationMs}
        label={compact ? "下载组件" : "下载组件源码"}
      />
      {!compact && (
        <span className="font-mono-num text-[11px] text-fg-muted">
          {sound ? "点击体验弹簧进度与合成音效" : "静音模式"}
        </span>
      )}
    </div>
  );
}
