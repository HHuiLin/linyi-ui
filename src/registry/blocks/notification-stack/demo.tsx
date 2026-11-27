"use client";

import { NotificationStack } from "./component";

export interface NotificationStackDemoProps {
  compact?: boolean;
}

export function NotificationStackDemo({ compact = false }: NotificationStackDemoProps) {
  return <NotificationStack compact={compact} />;
}
