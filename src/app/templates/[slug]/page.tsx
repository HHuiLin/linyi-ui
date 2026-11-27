import type { Metadata } from "next";
import { TEMPLATES, getTemplateBySlug } from "@/data/templates";
import { TemplateDetailClient } from "./template-detail-client";

export function generateStaticParams() {
  return TEMPLATES.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tpl = getTemplateBySlug(slug);
  if (!tpl) {
    return { title: "未找到模板" };
  }
  return {
    title: `${tpl.name} 模板`,
    description: tpl.summary,
  };
}

export default async function TemplateDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <TemplateDetailClient slug={slug} />;
}
