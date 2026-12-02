"use client";

import { usePathname } from "next/navigation";
import { CommandPalette } from "@/components/command-palette";
import { SiteHeader } from "@/components/site-header";
import { InstantNavFrame, InstantNavProvider } from "@/components/instant-nav";
import { isPreviewPath } from "@/components/blocks/preview-protocol";
import { normalizePathname } from "@/lib/pathname";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const path = normalizePathname(usePathname());
  if (isPreviewPath(path)) {
    return <div id="main-content">{children}</div>;
  }
  return (
    <InstantNavProvider>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[var(--z-toast)] focus:rounded-full focus:px-3.5 focus:py-2 focus:text-xs"
        style={{ background: "var(--bg-inverse)", color: "var(--fg-inverse)" }}
      >
        跳至正文
      </a>
      <SiteHeader />
      <InstantNavFrame>{children}</InstantNavFrame>
      <CommandPalette />
    </InstantNavProvider>
  );
}
