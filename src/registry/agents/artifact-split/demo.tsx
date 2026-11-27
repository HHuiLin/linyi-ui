"use client";

import * as React from "react";
import { ArtifactSplit } from "./component";

export function ArtifactSplitDemo({ compact = false }: { compact?: boolean }) {
  return <ArtifactSplit compact={compact} />;
}
