import React from "react";

interface ProBadgeProps {
  className?: string;
}

/**
 * Canonical Linyi UI Pro indicator.
 * Always displays explicit "Pro" text (never an unlabeled dot) for UX clarity and AX readability.
 */
export function ProBadge({ className = "" }: ProBadgeProps) {
  return (
    <span
      className={`inline-flex items-center justify-center font-mono-num text-[10px] font-medium leading-none tracking-wide px-1.5 py-[3px] rounded-[5px] flex-shrink-0 ${className}`}
      style={{
        background: "var(--accent-soft)",
        color: "var(--accent)",
        border: "1px solid var(--accent-border)",
      }}
    >
      Pro
    </span>
  );
}
