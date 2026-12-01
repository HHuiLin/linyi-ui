"use client";

import { usePathname } from "next/navigation";
import { ComponentsShell } from "@/components/components-shell";
import { normalizePathname } from "@/lib/pathname";

export default function ComponentsLayout({ children }: { children: React.ReactNode }) {
  const path = normalizePathname(usePathname());
  if (path === "/components/blocks") {
    return <div className="mx-auto max-w-[1440px] px-3 pb-20 pt-6 sm:px-6 lg:px-8">{children}</div>;
  }
  return <ComponentsShell>{children}</ComponentsShell>;
}
