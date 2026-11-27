"use client";

import { ArrowRight } from "lucide-react";
import { InkButton, type InkButtonSize } from "./component";

export function InkButtonDemo({
  deposition = true,
  size = "md",
  compact = false,
}: {
  deposition?: boolean;
  size?: InkButtonSize;
  compact?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2.5">
      <InkButton variant="dense" size={compact ? "sm" : size} deposition={deposition}>
        浓墨
        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
      </InkButton>
      <InkButton variant="wash" size={compact ? "sm" : size} deposition={deposition}>
        淡墨
      </InkButton>
      <InkButton variant="wipe" size={compact ? "sm" : size} deposition={deposition}>
        悬停看墨迹
      </InkButton>
    </div>
  );
}
