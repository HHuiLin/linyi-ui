"use client";

import * as React from "react";
import { ShareButton } from "./component";

export interface ShareButtonDemoProps {
  arcDirection?: "up" | "down";
  compact?: boolean;
}

export function ShareButtonDemo({
  arcDirection = "up",
}: ShareButtonDemoProps) {
  return (
    <div
      className={
        arcDirection === "up"
          ? "flex min-h-[156px] w-full items-end justify-center pb-3 pt-20"
          : "flex min-h-[156px] w-full items-start justify-center pb-20 pt-3"
      }
    >
      <ShareButton
        arcDirection={arcDirection}
        shareUrl="https://linyiui.cn/motion/share-button"
      />
    </div>
  );
}
