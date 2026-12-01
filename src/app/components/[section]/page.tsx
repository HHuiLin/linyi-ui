import type { Metadata } from "next";
import { SECTION_META, type CatalogSection } from "@/data/catalog";
import { BlocksShowcase } from "@/components/blocks/blocks-showcase";
import { SectionCatalogClient } from "./section-catalog-client";

const SECTIONS: CatalogSection[] = ["ui", "motion", "oriental", "agents", "blocks"];

export function generateStaticParams() {
  return SECTIONS.map((section) => ({ section }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section } = await params;
  const meta = SECTION_META[section as CatalogSection];
  if (!meta) {
    return { title: "组件目录" };
  }
  return {
    title: `${meta.title}（${meta.label}）`,
    description: `Linyi UI ${meta.label}组件目录，提供在线交互预览与 shadcn CLI 源码安装。`,
  };
}

export default async function SectionCatalogPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (section === "blocks") return <BlocksShowcase />;
  return <SectionCatalogClient rawSection={section} />;
}
