"use client";

import { createContext, useContext, type ComponentType } from "react";
import dynamic from "next/dynamic";
import { PreviewFallback } from "./preview-fallback";

/** 详情页从服务端传入当前这一个演示。目录页没有这份，仍按需取脚本。 */
export const ResolvedDemoContext = createContext<ComponentType<Record<string, unknown>> | null>(null);

export function bindDemo<P extends object = Record<string, unknown>>(
  load: () => Promise<{ default: ComponentType<P> } | ComponentType<P>>,
  options?: { ssr?: boolean },
): ComponentType<P> {
  const Dyn = dynamic(load as () => Promise<{ default: ComponentType<P> }>, {
    loading: PreviewFallback,
    ssr: options?.ssr,
  });
  function Bound(props: P) {
    const Resolved = useContext(ResolvedDemoContext) as ComponentType<P> | null;
    if (Resolved) return <Resolved {...props} />;
    return <Dyn {...props} />;
  }
  return Bound;
}
