"use client";

import { BentoMetrics } from "./component";

export interface BentoMetricsDemoProps {
  compact?: boolean;
}

export function BentoMetricsDemo({ compact = false }: BentoMetricsDemoProps) {
  return <BentoMetrics compact={compact} />;
}
