"use client";

import * as React from "react";
import { ModelSelector } from "./component";

export function ModelSelectorDemo({ compact = false }: { compact?: boolean }) {
  return <ModelSelector compact={compact} />;
}
