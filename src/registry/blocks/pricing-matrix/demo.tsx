"use client";

import * as React from "react";
import { PricingMatrix } from "./component";

export function PricingMatrixDemo({ compact = false }: { compact?: boolean }) {
  return <PricingMatrix compact={compact} mode="three-tier" />;
}
