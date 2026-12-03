"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { MessageStatus, type MessageStatusValue } from "./component";

export interface MessageStatusDemoProps {
  showLabel?: boolean;
  readTone?: "accent" | "info";
  compact?: boolean;
}

const STAGES: { id: MessageStatusValue; label: string }[] = [
  { id: "sending", label: "发送中" },
  { id: "sent", label: "已发送" },
  { id: "delivered", label: "已送达" },
  { id: "read", label: "已读" },
];

export function MessageStatusDemo({
  showLabel = true,
  readTone = "accent",
  compact = false,
}: MessageStatusDemoProps) {
  const [status, setStatus] = React.useState<MessageStatusValue>("delivered");
  const timerRef = React.useRef<number[]>([]);

  const clearTimers = () => {
    for (const t of timerRef.current) window.clearTimeout(t);
    timerRef.current = [];
  };

  React.useEffect(() => clearTimers, []);

  const replaySequence = () => {
    clearTimers();
    setStatus("sending");
    timerRef.current = [
      window.setTimeout(() => setStatus("sent"), 1100),
      window.setTimeout(() => setStatus("delivered"), 2000),
      window.setTimeout(() => setStatus("read"), 2900),
    ];
  };

  if (compact) {
    return (
      <div className="flex items-center justify-center gap-3">
        <div className="flex items-center gap-2 rounded-panel border border-line bg-surface px-3 py-2">
          <span className="text-xs text-fg">方案已更新</span>
          <MessageStatus status={status} showLabel={false} readTone={readTone} />
        </div>
        <button
          type="button"
          onClick={replaySequence}
          className="rounded-pill border border-line bg-surface px-2.5 py-1 text-xs text-fg-secondary transition-colors hover:bg-surface-hover hover:text-fg"
        >
          重播
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-end gap-3 rounded-panel border border-line bg-surface px-4 py-3">
        <span className="text-xs text-fg">已把新版标注传到共享目录，请查收。</span>
        <MessageStatus
          status={status}
          showLabel={showLabel}
          readTone={readTone}
          className="shrink-0"
        />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-1.5" role="group" aria-label="切换消息回执阶段">
        {STAGES.map((stage) => (
          <button
            key={stage.id}
            type="button"
            onClick={() => {
              clearTimers();
              setStatus(stage.id);
            }}
            aria-pressed={status === stage.id}
            className={cn(
              "rounded-pill border px-2.5 py-1 text-xs transition-colors",
              status === stage.id
                ? "border-accent-border bg-accent-soft text-accent"
                : "border-line bg-surface text-fg-secondary hover:bg-surface-hover hover:text-fg"
            )}
          >
            {stage.label}
          </button>
        ))}
        <button
          type="button"
          onClick={replaySequence}
          className="rounded-pill border border-line bg-well px-2.5 py-1 text-xs text-fg transition-colors hover:bg-surface-hover"
        >
          重播全流程
        </button>
      </div>
    </div>
  );
}
