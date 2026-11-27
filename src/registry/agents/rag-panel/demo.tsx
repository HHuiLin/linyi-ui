"use client";

import * as React from "react";
import { RagPanel } from "./component";

export function RagPanelDemo({ compact = false }: { compact?: boolean }) {
  return <RagPanel compact={compact} />;
}
