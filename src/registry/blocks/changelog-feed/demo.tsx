"use client";

import * as React from "react";
import { ChangelogFeed } from "./component";

export function ChangelogFeedDemo({ compact = false }: { compact?: boolean }) {
  return <ChangelogFeed compact={compact} />;
}
