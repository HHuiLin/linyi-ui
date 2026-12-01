"use client";

import type { ComponentType } from "react";
import dynamic from "next/dynamic";
import type { TemplateItem } from "@/data/templates";

interface TemplateProps {
  embedded?: boolean;
}

// 每套模板各自引用 5–10 个实时组件：按模板拆分为独立代码块，
// 页面只下载当前展示的那一套，避免定价页、Pro 页与模板详情页一次性打包全部模板。
function TemplateFallback() {
  return (
    <div
      aria-hidden="true"
      className="template-fallback flex h-[460px] w-full items-center justify-center bg-well/25"
    >
      <div className="h-24 w-40 rounded-xl bg-well opacity-40" />
    </div>
  );
}

const templateCache = new Map<TemplateItem["slug"], ComponentType<TemplateProps>>();
const templateInflight = new Set<string>();

function cacheTemplate(slug: TemplateItem["slug"], component: ComponentType<TemplateProps>) {
  templateCache.set(slug, component);
  return { default: component };
}

const AiLandingTemplate = dynamic<TemplateProps>(
  () => import("./ai-landing-template").then((m) => cacheTemplate("ai-landing", m.AiLandingTemplate)),
  { loading: TemplateFallback }
);

const AgentStudioTemplate = dynamic<TemplateProps>(
  () => import("./agent-studio-template").then((m) => cacheTemplate("agent-studio", m.AgentStudioTemplate)),
  { loading: TemplateFallback }
);

const SaasConsoleTemplate = dynamic<TemplateProps>(
  () => import("./saas-console-template").then((m) => cacheTemplate("saas-console", m.SaasConsoleTemplate)),
  { loading: TemplateFallback }
);

const OrientalAtelierTemplate = dynamic<TemplateProps>(
  () => import("./oriental-atelier-template").then((m) => cacheTemplate("oriental-atelier", m.OrientalAtelierTemplate)),
  { loading: TemplateFallback }
);

const DevtoolDocsTemplate = dynamic<TemplateProps>(
  () => import("./devtool-docs-template").then((m) => cacheTemplate("devtool-docs", m.DevtoolDocsTemplate)),
  { loading: TemplateFallback }
);

const AiEvalHubTemplate = dynamic<TemplateProps>(
  () => import("./ai-eval-hub-template").then((m) => cacheTemplate("ai-eval-hub", m.AiEvalHubTemplate)),
  { loading: TemplateFallback }
);

const DesignStudioTemplate = dynamic<TemplateProps>(
  () => import("./design-studio-template").then((m) => cacheTemplate("design-studio", m.DesignStudioTemplate)),
  { loading: TemplateFallback }
);

const OrientalCommerceTemplate = dynamic<TemplateProps>(
  () =>
    import("./oriental-commerce-template").then((m) => cacheTemplate("oriental-commerce", m.OrientalCommerceTemplate)),
  { loading: TemplateFallback }
);

const TEMPLATES_BY_SLUG: Record<TemplateItem["slug"], ComponentType<TemplateProps>> = {
  "ai-landing": AiLandingTemplate,
  "agent-studio": AgentStudioTemplate,
  "saas-console": SaasConsoleTemplate,
  "oriental-atelier": OrientalAtelierTemplate,
  "devtool-docs": DevtoolDocsTemplate,
  "ai-eval-hub": AiEvalHubTemplate,
  "design-studio": DesignStudioTemplate,
  "oriental-commerce": OrientalCommerceTemplate,
};

export function preloadTemplate(slug: string) {
  if (!(slug in TEMPLATES_BY_SLUG) || templateCache.has(slug as TemplateItem["slug"]) || templateInflight.has(slug)) {
    return;
  }
  templateInflight.add(slug);
  const finish = () => templateInflight.delete(slug);
  const run = () => {
    switch (slug) {
      case "ai-landing":
        return import("./ai-landing-template").then((m) => cacheTemplate("ai-landing", m.AiLandingTemplate));
      case "agent-studio":
        return import("./agent-studio-template").then((m) => cacheTemplate("agent-studio", m.AgentStudioTemplate));
      case "saas-console":
        return import("./saas-console-template").then((m) => cacheTemplate("saas-console", m.SaasConsoleTemplate));
      case "oriental-atelier":
        return import("./oriental-atelier-template").then((m) =>
          cacheTemplate("oriental-atelier", m.OrientalAtelierTemplate)
        );
      case "devtool-docs":
        return import("./devtool-docs-template").then((m) => cacheTemplate("devtool-docs", m.DevtoolDocsTemplate));
      case "ai-eval-hub":
        return import("./ai-eval-hub-template").then((m) => cacheTemplate("ai-eval-hub", m.AiEvalHubTemplate));
      case "design-studio":
        return import("./design-studio-template").then((m) => cacheTemplate("design-studio", m.DesignStudioTemplate));
      case "oriental-commerce":
        return import("./oriental-commerce-template").then((m) =>
          cacheTemplate("oriental-commerce", m.OrientalCommerceTemplate)
        );
      default:
        return Promise.resolve(null);
    }
  };
  run().then(finish).catch(finish);
}

export function TemplateRenderer({
  slug,
  embedded = false,
}: {
  slug: TemplateItem["slug"];
  embedded?: boolean;
}) {
  const Cached = templateCache.get(slug);
  if (Cached) return <Cached embedded={embedded} />;
  const Template = TEMPLATES_BY_SLUG[slug];
  return <Template embedded={embedded} />;
}
