import type { Metadata } from "next";
import { getItemsBySection } from "@/data/catalog";
import { BlockPreviewCanvas } from "./preview-canvas";

export function generateStaticParams() {
  return getItemsBySection("blocks").map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = getItemsBySection("blocks").find((entry) => entry.slug === slug);
  return {
    title: item ? `${item.name} 预览` : "区块预览",
    robots: { index: false, follow: false },
  };
}

export default async function BlockPreviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <BlockPreviewCanvas slug={slug} />;
}
