"use client";

import type { ComponentType } from "react";
import dynamic from "next/dynamic";
import type { PageSlug } from "@/data/pages";

function PageFallback() {
  return <div aria-hidden="true" className="page-fallback min-h-[24rem] w-full bg-canvas" />;
}

const pageCache = new Map<PageSlug, ComponentType>();
const pageInflight = new Set<string>();

function cachePage(slug: PageSlug, component: ComponentType) {
  pageCache.set(slug, component);
  return { default: component };
}

const SaasLandingPage = dynamic(
  () => import("./saas-landing-page").then((mod) => cachePage("saas-landing-page", mod.SaasLandingPage)),
  { loading: PageFallback }
);

const PricingPage = dynamic(
  () => import("./pricing-page").then((mod) => cachePage("pricing-page", mod.PricingPage)),
  { loading: PageFallback }
);

const AuthFlowPage = dynamic(
  () => import("./auth-flow-page").then((mod) => cachePage("auth-flow-page", mod.AuthFlowPage)),
  { loading: PageFallback }
);

const WorkspaceSettingsPage = dynamic(
  () => import("./workspace-settings-page").then((mod) => cachePage("workspace-settings-page", mod.WorkspaceSettingsPage)),
  { loading: PageFallback }
);

const DocsChangelogPage = dynamic(
  () => import("./docs-changelog-page").then((mod) => cachePage("docs-changelog-page", mod.DocsChangelogPage)),
  { loading: PageFallback }
);

const OrientalBrandPage = dynamic(
  () => import("./oriental-brand-page").then((mod) => cachePage("oriental-brand-page", mod.OrientalBrandPage)),
  { loading: PageFallback }
);

const PAGES_BY_SLUG = {
  "saas-landing-page": SaasLandingPage,
  "pricing-page": PricingPage,
  "auth-flow-page": AuthFlowPage,
  "workspace-settings-page": WorkspaceSettingsPage,
  "docs-changelog-page": DocsChangelogPage,
  "oriental-brand-page": OrientalBrandPage,
} satisfies Record<PageSlug, ComponentType>;

export function preloadPage(slug: string) {
  if (!(slug in PAGES_BY_SLUG) || pageCache.has(slug as PageSlug) || pageInflight.has(slug)) return;
  pageInflight.add(slug);
  const finish = () => pageInflight.delete(slug);
  const run = () => {
    switch (slug) {
      case "saas-landing-page":
        return import("./saas-landing-page").then((mod) => cachePage("saas-landing-page", mod.SaasLandingPage));
      case "pricing-page":
        return import("./pricing-page").then((mod) => cachePage("pricing-page", mod.PricingPage));
      case "auth-flow-page":
        return import("./auth-flow-page").then((mod) => cachePage("auth-flow-page", mod.AuthFlowPage));
      case "workspace-settings-page":
        return import("./workspace-settings-page").then((mod) =>
          cachePage("workspace-settings-page", mod.WorkspaceSettingsPage)
        );
      case "docs-changelog-page":
        return import("./docs-changelog-page").then((mod) => cachePage("docs-changelog-page", mod.DocsChangelogPage));
      case "oriental-brand-page":
        return import("./oriental-brand-page").then((mod) => cachePage("oriental-brand-page", mod.OrientalBrandPage));
      default:
        return Promise.resolve(null);
    }
  };
  run().then(finish).catch(finish);
}

export function PageRenderer({ slug }: { slug: PageSlug }) {
  const Cached = pageCache.get(slug);
  if (Cached) return <Cached />;
  const Page = PAGES_BY_SLUG[slug];
  return <Page />;
}
