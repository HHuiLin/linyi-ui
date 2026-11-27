"use client";

import { AIWorkspace } from "./component";

export interface AIWorkspaceDemoProps {
  compact?: boolean;
}

export function AIWorkspaceDemo({ compact = false }: AIWorkspaceDemoProps) {
  return <AIWorkspace compact={compact} />;
}
