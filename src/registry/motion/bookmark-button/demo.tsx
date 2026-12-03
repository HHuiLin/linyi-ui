"use client";

import * as React from "react";
import { BookmarkButton } from "./component";

export interface BookmarkButtonDemoProps {
  showLabel?: boolean;
  compact?: boolean;
}

export function BookmarkButtonDemo({
  showLabel = true,
  compact = false,
}: BookmarkButtonDemoProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <BookmarkButton
        showLabel={showLabel}
        itemName="动效规范"
      />
      {!compact ? (
        <BookmarkButton
          defaultBookmarked
          showLabel={false}
          itemName="设计手册"
        />
      ) : null}
    </div>
  );
}
