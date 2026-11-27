"use client";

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
      className="flex h-[460px] w-full items-center justify-center bg-well/25"
    >
      <div className="h-24 w-40 rounded-xl bg-well opacity-40" />
    </div>
  );
}

const AiLandingTemplate = dynamic<TemplateProps>(
  () => import("./ai-landing-template").then((m) => ({ default: m.AiLandingTemplate })),
  { loading: TemplateFallback }
);

const AgentStudioTemplate = dynamic<TemplateProps>(
  () => import("./agent-studio-template").then((m) => ({ default: m.AgentStudioTemplate })),
  { loading: TemplateFallback }
);

const SaasConsoleTemplate = dynamic<TemplateProps>(
  () => import("./saas-console-template").then((m) => ({ default: m.SaasConsoleTemplate })),
  { loading: TemplateFallback }
);

const OrientalAtelierTemplate = dynamic<TemplateProps>(
  () => import("./oriental-atelier-template").then((m) => ({ default: m.OrientalAtelierTemplate })),
  { loading: TemplateFallback }
);

export function TemplateRenderer({
  slug,
  embedded = false,
}: {
  slug: TemplateItem["slug"];
  embedded?: boolean;
}) {
  const Template =
    slug === "ai-landing"
      ? AiLandingTemplate
      : slug === "agent-studio"
        ? AgentStudioTemplate
        : slug === "oriental-atelier"
          ? OrientalAtelierTemplate
          : SaasConsoleTemplate;

  return <Template embedded={embedded} />;
}
