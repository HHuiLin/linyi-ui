"use client";

import type { CatalogSection } from "@/data/catalog";
import type { ThemeMode } from "@/components/app-provider";
import { UiPreview } from "./ui-previews";
import { MotionPreview } from "./motion-previews";
import { OrientalPreview } from "./oriental-previews";
import { AgentPreview } from "./agent-previews";
import { BlockPreview } from "./block-previews";

interface CatalogPreviewProps {
  section: CatalogSection;
  slug: string;
  values?: Record<string, number | string | boolean>;
  compact?: boolean;
  /** 首页舞台：让组件铺满卡片，而不是缩成居中小样 */
  stage?: boolean;
  forcedTheme?: ThemeMode;
  onValuesChange?: (patch: Record<string, number | string | boolean>) => void;
}

/**
 * 分区分发器直接静态引用 5 个轻量分发模块（仅含 switch 与属性映射），
 * 单个演示仍由各 `*-previews.tsx` 通过 `next/dynamic` 独立拆分代码块，
 * 消除双层 dynamic 串行下载瀑布与二次闪烁。
 */
export function CatalogPreview({
  section,
  slug,
  values = {},
  compact = false,
  stage = false,
  forcedTheme,
  onValuesChange,
}: CatalogPreviewProps) {
  if (section === "ui") {
    return <UiPreview slug={slug} values={values} compact={compact} />;
  }
  if (section === "motion") {
    return (
      <MotionPreview
        slug={slug}
        values={values}
        compact={compact}
        stage={stage}
        forcedTheme={forcedTheme}
      />
    );
  }
  if (section === "oriental") {
    return <OrientalPreview slug={slug} values={values} compact={compact} onValuesChange={onValuesChange} />;
  }
  if (section === "agents") {
    return <AgentPreview slug={slug} values={values} compact={compact} stage={stage} />;
  }
  return <BlockPreview slug={slug} values={values} compact={compact} />;
}
