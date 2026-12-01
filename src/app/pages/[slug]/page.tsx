import type { Metadata } from "next";
import { PAGES, getPageBySlug } from "@/data/pages";
import { PageDetailClient } from "./page-detail-client";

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
  if (!page) return { title: "未找到单页" };
  return {
    title: page.name,
    description: page.summary,
  };
}

export default async function FullPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <PageDetailClient slug={slug} />;
}
