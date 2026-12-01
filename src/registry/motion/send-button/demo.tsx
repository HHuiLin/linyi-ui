"use client";

import { SendButton } from "./component";

export interface SendButtonDemoProps {
  compact?: boolean;
}

export function SendButtonDemo({ compact = false }: SendButtonDemoProps) {
  return (
    <div className="flex items-center gap-2 rounded-pill border border-line bg-surface py-1 pl-3 pr-1">
      <span className="text-xs text-fg">{compact ? "清单已写好" : "核对清单已写好"}</span>
      <SendButton
        onSend={() =>
          new Promise((resolve) => {
            window.setTimeout(resolve, compact ? 280 : 480);
          })
        }
      />
    </div>
  );
}
