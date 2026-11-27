"use client";

import * as React from "react";
import { AuthCard } from "./component";

export function AuthCardDemo({ compact = false }: { compact?: boolean }) {
  return <AuthCard compact={compact} />;
}
