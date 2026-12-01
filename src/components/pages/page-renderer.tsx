"use client";

import type { ComponentType } from "react";
import dynamic from "next/dynamic";
import type { PageSlug } from "@/data/pages";

function PageFallback() {
  return <div aria-hidden="true" className="min-h-[24rem] w-full bg-canvas" />;
}

const SaasLandingPage = dynamic(() => import("./saas-landing-page").then((mod) => mod.SaasLandingPage), {
  loading: PageFallback,
});

const PricingPage = dynamic(() => import("./pricing-page").then((mod) => mod.PricingPage), {
  loading: PageFallback,
});

const AuthFlowPage = dynamic(() => import("./auth-flow-page").then((mod) => mod.AuthFlowPage), {
  loading: PageFallback,
});

const WorkspaceSettingsPage = dynamic(
  () => import("./workspace-settings-page").then((mod) => mod.WorkspaceSettingsPage),
  { loading: PageFallback }
);

const DocsChangelogPage = dynamic(
  () => import("./docs-changelog-page").then((mod) => mod.DocsChangelogPage),
  { loading: PageFallback }
);

const OrientalBrandPage = dynamic(
  () => import("./oriental-brand-page").then((mod) => mod.OrientalBrandPage),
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

export function PageRenderer({ slug }: { slug: PageSlug }) {
  const Page = PAGES_BY_SLUG[slug];
  return <Page />;
}
