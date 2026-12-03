"use client";

import * as React from "react";
import { ReactionPicker } from "./component";

export interface ReactionPickerDemoProps {
  showCount?: boolean;
  compact?: boolean;
}

export function ReactionPickerDemo({
  showCount = true,
  compact = false,
}: ReactionPickerDemoProps) {
  return (
    <div className="flex min-h-[120px] flex-wrap items-end justify-center gap-3 pb-2 pt-14">
      <ReactionPicker count={12} showCount={showCount} />
      {!compact ? (
        <ReactionPicker defaultValue="love" count={27} showCount={showCount} />
      ) : null}
    </div>
  );
}
