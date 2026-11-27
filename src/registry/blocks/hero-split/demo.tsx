"use client";

import * as React from "react";
import { HeroSplit } from "./component";

export function HeroSplitDemo({ compact = false }: { compact?: boolean }) {
  return <HeroSplit compact={compact} />;
}
