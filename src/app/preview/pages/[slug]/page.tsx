import type { Metadata } from "next";
import { PAGES, getPageBySlug } from "@/data/pages";
import { PagePreviewCanvas } from "./preview-canvas";

export function generateStaticParams() {
  return PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getPageBySlug(slug);
  return {
    title: page ? `${page.name} 预览` : "单页预览",
    robots: { index: false, follow: false },
  };
}

export default async function PagePreview({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <PagePreviewCanvas slug={slug} />;
}
