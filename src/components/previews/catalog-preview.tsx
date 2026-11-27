"use client";

import dynamic from "next/dynamic";
import type { CatalogSection } from "@/data/catalog";
import type { ThemeMode } from "@/components/app-provider";

const PreviewFallback = () => (
  <div className="w-full h-full min-h-[120px] flex items-center justify-center font-mono-num text-[11px] text-fg-muted">
    加载组件预览...
  </div>
);

const UiPreview = dynamic(
  () => import("./ui-previews").then((m) => ({ default: m.UiPreview })),
  { loading: PreviewFallback }
);

const MotionPreview = dynamic(
  () => import("./motion-previews").then((m) => ({ default: m.MotionPreview })),
  { loading: PreviewFallback }
);

const OrientalPreview = dynamic(
  () => import("./oriental-previews").then((m) => ({ default: m.OrientalPreview })),
  { loading: PreviewFallback }
);

const AgentPreview = dynamic(
  () => import("./agent-previews").then((m) => ({ default: m.AgentPreview })),
  { loading: PreviewFallback }
);

const BlockPreview = dynamic(
  () => import("./block-previews").then((m) => ({ default: m.BlockPreview })),
  { loading: PreviewFallback }
);

interface CatalogPreviewProps {
  section: CatalogSection;
  slug: string;
  values?: Record<string, number | string | boolean>;
  compact?: boolean;
  forcedTheme?: ThemeMode;
}

export function CatalogPreview({
  section,
  slug,
  values = {},
  compact = false,
  forcedTheme,
}: CatalogPreviewProps) {
  if (section === "ui") {
    return <UiPreview slug={slug} values={values} compact={compact} />;
  }
  if (section === "motion") {
    return <MotionPreview slug={slug} values={values} compact={compact} forcedTheme={forcedTheme} />;
  }
  if (section === "oriental") {
    return <OrientalPreview slug={slug} values={values} compact={compact} />;
  }
  if (section === "agents") {
    return <AgentPreview slug={slug} values={values} compact={compact} />;
  }
  return <BlockPreview slug={slug} values={values} compact={compact} />;
}
