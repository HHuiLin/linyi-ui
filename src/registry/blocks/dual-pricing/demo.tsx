"use client";

import { DualPricing } from "./component";

export interface DualPricingDemoProps {
  compact?: boolean;
}

export function DualPricingDemo({ compact = false }: DualPricingDemoProps) {
  return <DualPricing compact={compact} />;
}
