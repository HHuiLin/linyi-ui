"use client";

import * as React from "react";
import { FeatureBento } from "./component";

export function FeatureBentoDemo({ compact = false }: { compact?: boolean }) {
  return <FeatureBento compact={compact} />;
}
