"use client";

import * as React from "react";
import { PromptLibrary } from "./component";

export function PromptLibraryDemo({ compact = false }: { compact?: boolean }) {
  return <PromptLibrary compact={compact} />;
}
