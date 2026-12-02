"use client";

import { createContext, useContext, type ComponentType } from "react";
import dynamic from "next/dynamic";
import { PreviewFallback } from "./preview-fallback";

/** 详情页从服务端传入当前这一个演示。目录页没有这份，仍按需取脚本。 */
export const ResolvedDemoContext = createContext<ComponentType<Record<string, unknown>> | null>(null);

export function bindDemo(
  load: () => Promise<any>,
  options?: { ssr?: boolean },
): ComponentType<any> {
  const Dyn = dynamic(load as () => Promise<{ default: ComponentType<any> }>, {
    loading: PreviewFallback,
    ssr: options?.ssr,
  });
  function Bound(props: Record<string, unknown>) {
    const Resolved = useContext(ResolvedDemoContext);
    if (Resolved) return <Resolved {...props} />;
    return <Dyn {...props} />;
  }
  return Bound;
}
