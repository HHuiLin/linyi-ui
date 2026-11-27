"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useApp } from "@/components/app-provider";

interface CopyButtonProps {
  text: string;
  label?: string;
  toastMessage?: string;
  variant?: "clear" | "dark" | "accent";
  className?: string;
}

/**
 * Reusable clipboard copy trigger with accessible live state and unified toast feedback.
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

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
    setCopied(true);
    showToast(toastMessage);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? "已复制" : label}
      className={`lg-btn lg-${variant} px-3.5 min-h-[34px] text-xs flex-shrink-0 ${className}`}
    >
      {copied ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
      <span>{copied ? "已复制" : label}</span>
    </button>
  );
}
