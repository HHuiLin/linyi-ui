"use client";

import * as React from "react";
import { BeamFlow } from "./component";

export function BeamFlowDemo({
  speed = 2.4,
  compact = false,
}: {
  speed?: number;
  compact?: boolean;
}) {
  return <BeamFlow speed={speed} compact={compact} />;
}
