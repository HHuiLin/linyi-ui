"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { useApp } from "@/components/app-provider";
import { copyTextToClipboard } from "@/lib/clipboard";

interface CopyButtonProps {
  text: string;
  label?: string;
  toastMessage?: string;
  variant?: "clear" | "dark" | "accent";
  className?: string;
}

const VARIANT_CLASS = {
  clear: "ui-btn-default",
  dark: "ui-btn-solid",
  accent: "ui-btn-accent",
} as const;

/**
 * Reusable clipboard copy trigger with in-app WebView fallback and unified toast feedback.
 */
export function CopyButton({
  text,
  label = "复制",
  toastMessage = "已复制",
  variant = "dark",
  className = "",
}: CopyButtonProps) {
  const { showToast } = useApp();
  const [copied, setCopied] = useState(false);
  // 提示复位定时器：重复触发时先清除旧定时器，卸载时统一清理，避免提前复位与卸载后更新状态
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    },
    []
  );

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopied(true);
      showToast(toastMessage);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      resetTimerRef.current = setTimeout(() => setCopied(false), 1500);
    } else {
      showToast("当前浏览器限制自动复制，请长按文本手动复制");
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? "已复制" : label}
      className={`ui-btn ${VARIANT_CLASS[variant]} px-3.5 min-h-[34px] text-xs flex-shrink-0 ${className}`}
    >
      {copied ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
      <span>{copied ? "已复制" : label}</span>
    </button>
  );
}
