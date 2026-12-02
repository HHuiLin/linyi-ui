"use client";

import { createContext, useContext } from "react";
import { usePathname } from "next/navigation";
import { normalizePathname } from "@/lib/pathname";

export interface InstantNavValue {
  path: string;
  /** 当前正文由点击直接换上，不再等服务器那一页 */
  driving: boolean;
  open: (href: string) => boolean;
}

export const InstantNavContext = createContext<InstantNavValue | null>(null);

export function useSitePath() {
  const nextPath = normalizePathname(usePathname());
  const ctx = useContext(InstantNavContext);
  return ctx?.path ?? nextPath;
}

export function useInstantNav() {
  const ctx = useContext(InstantNavContext);
  if (!ctx) return { path: "/", driving: false, open: (_href: string) => false };
  return ctx;
}
