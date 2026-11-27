"use client";

import { NacreMirrorStage, type NacreTone } from "./component";

export function NacreMirrorStageDemo({
  iridescence = "celadon",
  intensity = 0.8,
  compact = false,
}: {
  iridescence?: NacreTone;
  intensity?: number;
  compact?: boolean;
}) {
  return <NacreMirrorStage iridescence={iridescence} intensity={intensity} compact={compact} />;
}
