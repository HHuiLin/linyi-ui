"use client";

import * as React from "react";
import { LikeButton } from "./component";

export interface LikeButtonDemoProps {
  showCount?: boolean;
  compact?: boolean;
}

export function LikeButtonDemo({
  showCount = true,
  compact = false,
}: LikeButtonDemoProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <LikeButton count={128} showCount={showCount} />
      {!compact ? (
        <LikeButton
          defaultLiked
          count={1240}
          compactNumber="en"
          showCount={showCount}
        />
      ) : null}
    </div>
  );
}
