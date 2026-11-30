"use client";

import * as React from "react";
import { SparklineChart, type ChartPeriod } from "./component";

export function SparklineChartDemo({
  period = "30d",
  compact = false,
  stage = false,
}: {
  period?: ChartPeriod;
  compact?: boolean;
  stage?: boolean;
}) {
  return <SparklineChart defaultPeriod={period} compact={compact} stage={stage} />;
}
