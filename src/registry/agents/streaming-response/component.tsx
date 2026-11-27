"use client";

import * as React from "react";
import { Check, Copy, RotateCw, Square } from "lucide-react";
import { cn } from "@/lib/cn";

export interface StreamingResponseProps {
  text: string;
  speedMs?: number;
  chunkSize?: number;
  autoStart?: boolean;
  compact?: boolean;
  onComplete?: () => void;
  className?: string;
}

export function StreamingResponse({
  text,
  speedMs = 38,
  chunkSize = 2,
  autoStart = false,
  compact = false,
  onComplete,
  className,
}: StreamingResponseProps) {
  const [length, setLength] = React.useState(autoStart ? 0 : text.length);
  const [streaming, setStreaming] = React.useState(autoStart);
  const [stopped, setStopped] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const intervalRef = React.useRef<number | null>(null);
  const copyTimerRef = React.useRef<number | null>(null);
  const onCompleteRef = React.useRef(onComplete);
  onCompleteRef.current = onComplete;

  const clearStreamTimer = React.useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startStream = React.useCallback(() => {
    clearStreamTimer();
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    if (reduced) {
      setLength(text.length);
      setStreaming(false);
      setStopped(false);
      onCompleteRef.current?.();
      return;
    }

    setStopped(false);
    setStreaming(true);
    setLength(Math.min(chunkSize, text.length));

    let current = Math.min(chunkSize, text.length);
    intervalRef.current = window.setInterval(() => {
      current += chunkSize;
      if (current >= text.length) {
        setLength(text.length);
        setStreaming(false);
        clearStreamTimer();
        onCompleteRef.current?.();
      } else {
        setLength(current);
      }
    }, speedMs);
  }, [text, speedMs, chunkSize, clearStreamTimer]);

  const stopStream = React.useCallback(() => {
    clearStreamTimer();
    setStreaming(false);
    setStopped(true);
  }, [clearStreamTimer]);

  React.useEffect(() => {
    if (autoStart) {
      startStream();
    } else {
      clearStreamTimer();
      setLength(text.length);
      setStreaming(false);
      setStopped(false);
    }
    return () => {
      clearStreamTimer();
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, [autoStart, text, startStream, clearStreamTimer]);

  const visibleText = text.slice(0, length);

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(visibleText);
    } catch {
      // Ignore clipboard permission errors in restricted sandboxes
    }
    setCopied(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <div
      className={cn(
        "w-full rounded-[14px] bg-surface border border-line shadow-panel flex flex-col",
        compact ? "p-3 gap-2.5" : "p-4 gap-3",
        className
      )}
    >
      <div
        aria-live="polite"
        className={cn(
          "text-fg leading-relaxed whitespace-pre-wrap break-words",
          compact ? "text-xs min-h-[38px]" : "text-[13px] min-h-[58px]"
        )}
      >
        <span>{visibleText}</span>
        {streaming && (
          <span
            aria-hidden="true"
            className="inline-block w-[6px] h-[14px] ml-0.5 align-middle rounded-[1px] bg-accent animate-pulse"
          />
        )}
      </div>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-line">
        <div className="flex items-center gap-1.5">
          {streaming ? (
            <button
              type="button"
              onClick={stopStream}
              className="inline-flex items-center gap-1 h-7 px-2.5 rounded-pill bg-danger-soft text-danger border border-danger-border text-[11px] font-medium cursor-pointer transition-colors hover:opacity-90"
            >
              <Square className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
              <span>停止</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={startStream}
              className="inline-flex items-center gap-1 h-7 px-2.5 rounded-pill bg-well hover:bg-well/80 border border-line text-[11px] text-fg-secondary hover:text-fg cursor-pointer transition-colors"
            >
              <RotateCw className="w-3 h-3" aria-hidden="true" />
              <span>重新生成</span>
            </button>
          )}

          {!compact && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 h-7 px-2.5 rounded-pill bg-transparent hover:bg-well border border-line text-[11px] text-fg-secondary hover:text-fg cursor-pointer transition-colors"
            >
              {copied ? (
                <Check className="w-3 h-3 text-success" aria-hidden="true" />
              ) : (
                <Copy className="w-3 h-3" aria-hidden="true" />
              )}
              <span>{copied ? "已复制" : "复制文本"}</span>
            </button>
          )}
        </div>

        <span className="font-mono-num text-[10px] text-fg-muted">
          {streaming ? "生成中" : stopped ? "已停止" : "完成"} · {length}/{text.length}
        </span>
      </div>
    </div>
  );
}
