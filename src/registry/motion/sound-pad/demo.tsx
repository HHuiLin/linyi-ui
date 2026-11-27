"use client";

import * as React from "react";
import { SoundPad } from "./component";

export function SoundPadDemo({
  pitch = 1,
  compact = false,
}: {
  pitch?: number;
  compact?: boolean;
}) {
  return <SoundPad pitch={pitch} compact={compact} />;
}
