"use client";

import * as React from "react";
import { UpvoteButton } from "./component";

export interface UpvoteButtonDemoProps {
  orientation?: "horizontal" | "vertical";
  compact?: boolean;
}

export function UpvoteButtonDemo({
  orientation = "horizontal",
  compact = false,
}: UpvoteButtonDemoProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
      <UpvoteButton count={42} orientation={orientation} />
      {!compact ? (
        <UpvoteButton
          defaultUpvoted
          count={99}
          orientation={orientation === "horizontal" ? "vertical" : "horizontal"}
        />
      ) : null}
    </div>
  );
}
