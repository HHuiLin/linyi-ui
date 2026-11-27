"use client";

import * as React from "react";
import { RoiCalculator } from "./component";

export function RoiCalculatorDemo({ compact = false }: { compact?: boolean }) {
  return <RoiCalculator compact={compact} />;
}
