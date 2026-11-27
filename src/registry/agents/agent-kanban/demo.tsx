"use client";

import * as React from "react";
import { AgentKanban } from "./component";

export function AgentKanbanDemo({ compact = false }: { compact?: boolean }) {
  return <AgentKanban compact={compact} />;
}
