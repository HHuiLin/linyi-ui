"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/cn";

export type MessageBubbleRole = "user" | "assistant";

export interface MessageBubbleProps {
  role: MessageBubbleRole;
  content: string;
  timestamp?: string;
  model?: string;
  onCopy?: (content: string) => void;
  compact?: boolean;
  className?: string;
}

export function MessageBubble({
  role,
  content,
  timestamp,
  model,
  onCopy,
  compact = false,
  className,
}: MessageBubbleProps) {
  const [copied, setCopied] = React.useState(false);
  const timerRef = React.useRef<number | null>(null);
  const isUser = role === "user";

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(content);
    } catch {
      // Ignore clipboard permission denial in sandboxed contexts
    }
    onCopy?.(content);
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div
      className={cn(
        "flex flex-col gap-1 max-w-[88%]",
        isUser ? "ml-auto items-end" : "mr-auto items-start",
        className
      )}
    >
      <div
        className={cn(
          "rounded-[14px] leading-relaxed whitespace-pre-wrap break-words",
          compact ? "px-3 py-2 text-[11px]" : "px-3.5 py-2.5 text-[13px]",
          isUser
            ? "bg-inverse text-fg-inverse rounded-br-[4px]"
            : "bg-surface text-fg border border-line shadow-panel rounded-bl-[4px]"
        )}
      >
        {content}
      </div>

      {(timestamp || model || !compact) && (
        <div
          className={cn(
            "flex items-center gap-2 px-1 font-mono-num text-[10px] text-fg-muted",
            isUser && "flex-row-reverse"
          )}
        >
          {model && !isUser && <span>{model}</span>}
          {timestamp && <span>{timestamp}</span>}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-pill hover:bg-well hover:text-fg cursor-pointer transition-colors"
            aria-label={copied ? "已复制消息内容" : "复制消息内容"}
          >
            {copied ? (
              <Check className="w-2.5 h-2.5 text-success" aria-hidden="true" />
            ) : (
              <Copy className="w-2.5 h-2.5" aria-hidden="true" />
            )}
            <span>{copied ? "已复制" : "复制"}</span>
          </button>
        </div>
      )}
    </div>
  );
}
