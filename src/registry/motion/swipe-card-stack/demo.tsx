"use client";

import * as React from "react";
import { SwipeCardStack } from "./component";

export function SwipeCardStackDemo({
  threshold = 75,
  compact = false,
}: {
  threshold?: number;
  compact?: boolean;
}) {
  return <SwipeCardStack threshold={threshold} compact={compact} />;
}
