"use client";

import * as React from "react";
import { SettingsPanel } from "./component";

export function SettingsPanelDemo({ compact = false }: { compact?: boolean }) {
  return <SettingsPanel compact={compact} />;
}
