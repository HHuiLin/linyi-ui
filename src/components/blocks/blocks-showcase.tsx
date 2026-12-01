import { getItemsBySection } from "@/data/catalog";
import { getRegistrySource } from "@/generated/registry-sources";
import { BlocksShowcaseClient } from "@/components/blocks/blocks-showcase-client";
import type { BlockStageSource } from "@/components/blocks/block-source";

export function BlocksShowcase() {
  const sources: Record<string, BlockStageSource> = {};
  for (const item of getItemsBySection("blocks")) {
    const source = getRegistrySource("blocks", item.slug);
    sources[item.slug] = {
      componentCode: source?.componentCode ?? "",
      previewSnippet: source?.previewSnippet ?? "",
      targetPath: source?.targetPath ?? "",
    };
  }
  return <BlocksShowcaseClient sources={sources} />;
}
