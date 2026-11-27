"use client";

import * as React from "react";
import { ReasoningTree } from "./component";

export function ReasoningTreeDemo({ compact = false }: { compact?: boolean }) {
  return <ReasoningTree compact={compact} />;
}
