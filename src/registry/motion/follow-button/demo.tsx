"use client";

import * as React from "react";
import { FollowButton } from "./component";

export interface FollowButtonDemoProps {
  compact?: boolean;
}

export function FollowButtonDemo({
  compact = false,
}: FollowButtonDemoProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <FollowButton username="林艺工作室" />
      {!compact ? (
        <FollowButton defaultFollowed username="设计系统周刊" />
      ) : null}
    </div>
  );
}
