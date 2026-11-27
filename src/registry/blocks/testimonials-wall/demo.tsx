"use client";

import * as React from "react";
import { TestimonialsWall } from "./component";

export function TestimonialsWallDemo({ compact = false }: { compact?: boolean }) {
  return <TestimonialsWall compact={compact} />;
}
