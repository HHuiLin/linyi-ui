"use client";

import * as React from "react";
import { MessageScroller } from "./component";
import { cn } from "@/lib/cn";

const EARLIER = [
  { id: "ask", role: "user" as const, text: "这一版要先看哪几处？" },
  { id: "reply", role: "assistant" as const, text: "先看复制、发送和铃铛，再看对话有没有被拉回底部。" },
];

const STREAM = "先把清单核对完，再决定要不要发出去。向上滚的时候，新出来的字会停在原地。";

export interface MessageScrollerDemoProps {
  compact?: boolean;
}

export function MessageScrollerDemo({ compact = false }: MessageScrollerDemoProps) {
  const [text, setText] = React.useState(STREAM.slice(0, compact ? STREAM.length : 6));

  React.useEffect(() => {
    if (compact || text.length >= STREAM.length) return;
    const timer = window.setTimeout(() => setText(STREAM.slice(0, text.length + 1)), 160);
    return () => window.clearTimeout(timer);
  }, [compact, text]);

  return (
    <MessageScroller
      busy={!compact && text.length < STREAM.length}
      className={cn("w-full max-w-md rounded-well border border-line bg-surface", compact ? "h-[180px]" : "h-[280px]")}
      viewportClassName="px-3 py-3"
    >
      {EARLIER.map((item) => (
        <p
          key={item.id}
          className={cn(
            "max-w-[85%] rounded-control px-3 py-2 text-xs leading-5",
            item.role === "user" ? "ml-auto bg-inverse text-fg-inverse" : "bg-well text-fg"
          )}
        >
          {item.text}
        </p>
      ))}
      <p className="max-w-[85%] rounded-control bg-well px-3 py-2 text-xs leading-5 text-fg">{text}</p>
    </MessageScroller>
  );
}
