import type { Metadata } from "next";
import { CATALOG_ITEMS, getCatalogItem } from "@/data/catalog";
import { getRegistrySource } from "@/generated/registry-sources";
import { getRegistryApi } from "@/generated/registry-api";
import { highlightCodeHtml } from "@/lib/highlight-code";
import { loadDetailDemo } from "@/components/previews/detail-demo";
import type { DetailSource } from "@/components/previews/detail-source";
import { ComponentDetailClient } from "./component-detail-client";

export function generateStaticParams() {
  return CATALOG_ITEMS.map((item) => ({
    section: item.section,
    slug: item.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string; slug: string }>;
}): Promise<Metadata> {
  const { section, slug } = await params;
  const item = getCatalogItem(section, slug);
  if (!item) {
    return { title: "未找到组件" };
  }
  return {
    title: item.name,
    description: item.summary,
  };
}

export default async function ComponentDetailPage({
  params,
}: {
  params: Promise<{ section: string; slug: string }>;
}) {
  const { section, slug } = await params;
  const registrySource = getRegistrySource(section, slug);
  const api = getRegistryApi(section, slug);
  const demo = await loadDetailDemo(section, slug);
  const detailSource: DetailSource | undefined = registrySource
    ? {
        targetPath: registrySource.targetPath,
        registryUrl: registrySource.registryUrl,
        dependencies: registrySource.dependencies,
        previewSnippet: registrySource.previewSnippet,
        componentHtml: highlightCodeHtml(registrySource.componentCode),
        componentText: registrySource.componentCode,
      }
    : undefined;
  return (
    <ComponentDetailClient
      section={section}
      slug={slug}
      demo={demo}
      detailSource={detailSource}
      api={api}
    />
  );
}
