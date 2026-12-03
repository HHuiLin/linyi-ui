import type { MetadataRoute } from "next";
import { CATALOG_ITEMS, type CatalogSection } from "@/data/catalog";
import { PAGES } from "@/data/pages";
import { TEMPLATES } from "@/data/templates";

export const dynamic = "force-static";

const BASE_URL = "https://linyiui.cn";
const SECTIONS: CatalogSection[] = ["ui", "motion", "oriental", "agents", "blocks"];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${BASE_URL}/`, lastModified: now, priority: 1 },
    { url: `${BASE_URL}/components/`, lastModified: now, priority: 0.92 },
    { url: `${BASE_URL}/blocks/`, lastModified: now, priority: 0.9 },
    { url: `${BASE_URL}/charts/`, lastModified: now, priority: 0.85 },
    { url: `${BASE_URL}/sounds/`, lastModified: now, priority: 0.85 },
    { url: `${BASE_URL}/pro/`, lastModified: now, priority: 0.9 },
    { url: `${BASE_URL}/pricing/`, lastModified: now, priority: 0.9 },
    { url: `${BASE_URL}/privacy/`, lastModified: now, priority: 0.3 },
    { url: `${BASE_URL}/refunds/`, lastModified: now, priority: 0.3 },
    { url: `${BASE_URL}/templates/`, lastModified: now, priority: 0.85 },
    { url: `${BASE_URL}/changelog/`, lastModified: now, priority: 0.7 },
    ...SECTIONS.map((section) => ({
      url: `${BASE_URL}/components/${section}/`,
      lastModified: now,
      priority: 0.85,
    })),
    ...CATALOG_ITEMS.map((item) => ({
      url: `${BASE_URL}/components/${item.section}/${item.slug}/`,
      lastModified: now,
      priority: 0.75,
    })),
    ...TEMPLATES.map((tpl) => ({
      url: `${BASE_URL}/templates/${tpl.slug}/`,
      lastModified: now,
      priority: 0.8,
    })),
    ...PAGES.map((page) => ({
      url: `${BASE_URL}/pages/${page.slug}/`,
      lastModified: now,
      priority: 0.8,
    })),
  ];
}
