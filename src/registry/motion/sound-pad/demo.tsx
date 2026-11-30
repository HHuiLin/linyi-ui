"use client";

import * as React from "react";
import { SoundPad } from "./component";

export function SoundPadDemo({
  pitch = 1,
  compact = false,
  stage = false,
}: {
  pitch?: number;
  compact?: boolean;
  stage?: boolean;
}) {
  return <SoundPad pitch={pitch} compact={compact} stage={stage} />;
}
