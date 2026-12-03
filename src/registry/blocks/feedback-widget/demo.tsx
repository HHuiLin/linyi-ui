"use client";

import * as React from "react";
import { FeedbackWidget } from "./component";

export interface FeedbackWidgetDemoProps {
  /** 演示发送结果 */
  outcome?: "success" | "failure";
  position?: "bottom-right" | "bottom-left";
  compact?: boolean;
}

export function FeedbackWidgetDemo({ outcome = "success", position = "bottom-right", compact = false }: FeedbackWidgetDemoProps) {
  const [sent, setSent] = React.useState<string[]>([]);

  return (
    <div className={compact ? "relative h-[340px] w-full max-w-md overflow-hidden rounded-2xl border border-line bg-surface-2" : "relative h-[460px] w-full max-w-3xl overflow-hidden rounded-2xl border border-line bg-surface-2"}>
      <div aria-hidden className="space-y-3 p-6">
        <div className="h-4 w-40 rounded-full bg-well" />
        <div className="h-3 w-full max-w-md rounded-full bg-well" />
        <div className="h-3 w-full max-w-sm rounded-full bg-well" />
        <div className="h-3 w-56 rounded-full bg-well" />
      </div>
      {!compact && sent.length > 0 && (
        <ul aria-label="已收到的反馈" className="mx-6 space-y-1 text-xs text-fg-muted">
          {sent.map((m, i) => (
            <li key={i} className="truncate">已收到：{m}</li>
          ))}
        </ul>
      )}
      <FeedbackWidget
        contained
        position={position}
        triggerLabel={compact ? undefined : "反馈"}
        onSubmit={async ({ message }) => {
          await new Promise((resolve) => setTimeout(resolve, 900));
          if (outcome === "failure") throw new Error("网络断开");
          setSent((list) => [message, ...list].slice(0, 3));
        }}
      />
    </div>
  );
}
