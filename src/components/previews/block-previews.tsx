"use client";

import dynamic from "next/dynamic";
import { PreviewFallback } from "./preview-fallback";
import type { DynamicIslandMode } from "@/registry/blocks/dynamic-island/component";
import type { DataTableDensity } from "@/registry/blocks/data-table/component";
import type { CtaEffect, CtaSurface } from "@/registry/blocks/cta-ambient-banner/component";

// 每个演示独立拆分为按需代码块：详情页只下载当前组件，目录页只下载进入视口的卡片
const AIWorkspaceDemo = dynamic(
  () => import("@/registry/blocks/ai-workspace/demo").then((m) => ({ default: m.AIWorkspaceDemo })),
  { loading: PreviewFallback }
);
const DualPricingDemo = dynamic(
  () => import("@/registry/blocks/dual-pricing/demo").then((m) => ({ default: m.DualPricingDemo })),
  { loading: PreviewFallback }
);
const BentoMetricsDemo = dynamic(
  () => import("@/registry/blocks/bento-metrics/demo").then((m) => ({ default: m.BentoMetricsDemo })),
  { loading: PreviewFallback }
);
const DynamicIslandDemo = dynamic(
  () => import("@/registry/blocks/dynamic-island/demo").then((m) => ({ default: m.DynamicIslandDemo })),
  { loading: PreviewFallback }
);
const CommandPaletteBlockDemo = dynamic(
  () => import("@/registry/blocks/command-palette-block/demo").then((m) => ({ default: m.CommandPaletteBlockDemo })),
  { loading: PreviewFallback }
);
const NotificationStackDemo = dynamic(
  () => import("@/registry/blocks/notification-stack/demo").then((m) => ({ default: m.NotificationStackDemo })),
  { loading: PreviewFallback }
);
const ProjectFolderDemo = dynamic(
  () => import("@/registry/blocks/project-folder/demo").then((m) => ({ default: m.ProjectFolderDemo })),
  { loading: PreviewFallback }
);
const FloatingActionBarDemo = dynamic(
  () => import("@/registry/blocks/floating-action-bar/demo").then((m) => ({ default: m.FloatingActionBarDemo })),
  { loading: PreviewFallback }
);
const FileUploadDemo = dynamic(
  () => import("@/registry/blocks/file-upload/demo").then((m) => ({ default: m.FileUploadDemo })),
  { loading: PreviewFallback }
);
const OtpInputDemo = dynamic(
  () => import("@/registry/blocks/otp-input/demo").then((m) => ({ default: m.OtpInputDemo })),
  { loading: PreviewFallback }
);
const PricingMatrixDemo = dynamic(
  () => import("@/registry/blocks/pricing-matrix/demo").then((m) => ({ default: m.PricingMatrixDemo })),
  { loading: PreviewFallback }
);
const RoiCalculatorDemo = dynamic(
  () => import("@/registry/blocks/roi-calculator/demo").then((m) => ({ default: m.RoiCalculatorDemo })),
  { loading: PreviewFallback }
);
const HeroSplitDemo = dynamic(
  () => import("@/registry/blocks/hero-split/demo").then((m) => ({ default: m.HeroSplitDemo })),
  { loading: PreviewFallback }
);
const FeatureBentoDemo = dynamic(
  () => import("@/registry/blocks/feature-bento/demo").then((m) => ({ default: m.FeatureBentoDemo })),
  { loading: PreviewFallback }
);
const AuthCardDemo = dynamic(
  () => import("@/registry/blocks/auth-card/demo").then((m) => ({ default: m.AuthCardDemo })),
  { loading: PreviewFallback }
);
const SettingsPanelDemo = dynamic(
  () => import("@/registry/blocks/settings-panel/demo").then((m) => ({ default: m.SettingsPanelDemo })),
  { loading: PreviewFallback }
);
const TestimonialsWallDemo = dynamic(
  () => import("@/registry/blocks/testimonials-wall/demo").then((m) => ({ default: m.TestimonialsWallDemo })),
  { loading: PreviewFallback }
);
const ChangelogFeedDemo = dynamic(
  () => import("@/registry/blocks/changelog-feed/demo").then((m) => ({ default: m.ChangelogFeedDemo })),
  { loading: PreviewFallback }
);
const BeamFlowDemo = dynamic(
  () => import("@/registry/blocks/beam-flow/demo").then((m) => ({ default: m.BeamFlowDemo })),
  { loading: PreviewFallback }
);
const DataTableDemo = dynamic(
  () => import("@/registry/blocks/data-table/demo").then((m) => ({ default: m.DataTableDemo })),
  { loading: PreviewFallback }
);

const HeroShowcaseScrollDemo = dynamic(
  () => import("@/registry/blocks/hero-showcase-scroll/demo").then((m) => ({ default: m.HeroShowcaseScrollDemo })),
  { loading: PreviewFallback }
);
const HeroInteractiveTerminalDemo = dynamic(
  () => import("@/registry/blocks/hero-interactive-terminal/demo").then((m) => ({ default: m.HeroInteractiveTerminalDemo })),
  { loading: PreviewFallback }
);
const LogoMarqueeWallDemo = dynamic(
  () => import("@/registry/blocks/logo-marquee-wall/demo").then((m) => ({ default: m.LogoMarqueeWallDemo })),
  { loading: PreviewFallback }
);
const FeatureScrollStoryDemo = dynamic(
  () => import("@/registry/blocks/feature-scroll-story/demo").then((m) => ({ default: m.FeatureScrollStoryDemo })),
  { loading: PreviewFallback }
);
const ComparisonTableBlockDemo = dynamic(
  () => import("@/registry/blocks/comparison-table-block/demo").then((m) => ({ default: m.ComparisonTableBlockDemo })),
  { loading: PreviewFallback }
);
const CtaAmbientBannerDemo = dynamic(
  () => import("@/registry/blocks/cta-ambient-banner/demo").then((m) => ({ default: m.CtaAmbientBannerDemo })),
  { loading: PreviewFallback }
);
const SiteFooterMatrixDemo = dynamic(
  () => import("@/registry/blocks/site-footer-matrix/demo").then((m) => ({ default: m.SiteFooterMatrixDemo })),
  { loading: PreviewFallback }
);

const AppShellSidebarDemo = dynamic(
  () => import("@/registry/blocks/app-shell-sidebar/demo").then((m) => ({ default: m.AppShellSidebarDemo })),
  { loading: PreviewFallback }
);
const AnalyticsDashboardBlockDemo = dynamic(
  () => import("@/registry/blocks/analytics-dashboard-block/demo").then((m) => ({ default: m.AnalyticsDashboardBlockDemo })),
  { loading: PreviewFallback }
);
const BillingSubscriptionBlockDemo = dynamic(
  () => import("@/registry/blocks/billing-subscription-block/demo").then((m) => ({ default: m.BillingSubscriptionBlockDemo })),
  { loading: PreviewFallback }
);
const OnboardingWizardDemo = dynamic(
  () => import("@/registry/blocks/onboarding-wizard/demo").then((m) => ({ default: m.OnboardingWizardDemo })),
  { loading: PreviewFallback }
);
const TeamRbacPanelDemo = dynamic(
  () => import("@/registry/blocks/team-rbac-panel/demo").then((m) => ({ default: m.TeamRbacPanelDemo })),
  { loading: PreviewFallback }
);
const AuditLogTimelineDemo = dynamic(
  () => import("@/registry/blocks/audit-log-timeline/demo").then((m) => ({ default: m.AuditLogTimelineDemo })),
  { loading: PreviewFallback }
);

const AgentChatShellDemo = dynamic(
  () => import("@/registry/blocks/agent-chat-shell/demo").then((m) => ({ default: m.AgentChatShellDemo })),
  { loading: PreviewFallback }
);
const WorkflowNodeCanvasDemo = dynamic(
  () => import("@/registry/blocks/workflow-node-canvas/demo").then((m) => ({ default: m.WorkflowNodeCanvasDemo })),
  { loading: PreviewFallback }
);
const EvalBenchmarkMatrixDemo = dynamic(
  () => import("@/registry/blocks/eval-benchmark-matrix/demo").then((m) => ({ default: m.EvalBenchmarkMatrixDemo })),
  { loading: PreviewFallback }
);
const KnowledgeBaseManagerDemo = dynamic(
  () => import("@/registry/blocks/knowledge-base-manager/demo").then((m) => ({ default: m.KnowledgeBaseManagerDemo })),
  { loading: PreviewFallback }
);
const VoiceAssistantStageDemo = dynamic(
  () => import("@/registry/blocks/voice-assistant-stage/demo").then((m) => ({ default: m.VoiceAssistantStageDemo })),
  { loading: PreviewFallback }
);
const OrientalExhibitionHeroDemo = dynamic(
  () => import("@/registry/blocks/oriental-exhibition-hero/demo").then((m) => ({ default: m.OrientalExhibitionHeroDemo })),
  { loading: PreviewFallback }
);
const ArtifactCollectionWallDemo = dynamic(
  () => import("@/registry/blocks/artifact-collection-wall/demo").then((m) => ({ default: m.ArtifactCollectionWallDemo })),
  { loading: PreviewFallback }
);
const CraftProcessTimelineDemo = dynamic(
  () => import("@/registry/blocks/craft-process-timeline/demo").then((m) => ({ default: m.CraftProcessTimelineDemo })),
  { loading: PreviewFallback }
);
const AtelierEditorialSplitDemo = dynamic(
  () => import("@/registry/blocks/atelier-editorial-split/demo").then((m) => ({ default: m.AtelierEditorialSplitDemo })),
  { loading: PreviewFallback }
);

export function BlockPreview({
  slug,
  values = {},
  compact = false,
}: {
  slug: string;
  values?: Record<string, number | string | boolean>;
  compact?: boolean;
}) {
  switch (slug) {
    case "ai-workspace":
      return <AIWorkspaceDemo compact={compact} />;
    case "dual-pricing":
      return <DualPricingDemo compact={compact} />;
    case "bento-metrics":
      return <BentoMetricsDemo compact={compact} />;
    case "dynamic-island":
      return (
        <DynamicIslandDemo
          mode={(values.mode as DynamicIslandMode) ?? "build"}
          compact={compact}
        />
      );
    case "command-palette-block":
      return <CommandPaletteBlockDemo compact={compact} />;
    case "notification-stack":
      return <NotificationStackDemo compact={compact} />;
    case "project-folder":
      return <ProjectFolderDemo compact={compact} />;
    case "floating-action-bar":
      return <FloatingActionBarDemo compact={compact} />;
    case "file-upload":
      return <FileUploadDemo compact={compact} />;
    case "otp-input":
      return (
        <OtpInputDemo
          length={(values.length as string | number) ?? 6}
          disabled={Boolean(values.disabled)}
          compact={compact}
        />
      );
    case "pricing-matrix":
      return <PricingMatrixDemo compact={compact} />;
    case "roi-calculator":
      return <RoiCalculatorDemo compact={compact} />;
    case "hero-split":
      return <HeroSplitDemo compact={compact} />;
    case "feature-bento":
      return <FeatureBentoDemo compact={compact} />;
    case "auth-card":
      return <AuthCardDemo compact={compact} />;
    case "settings-panel":
      return <SettingsPanelDemo compact={compact} />;
    case "testimonials-wall":
      return <TestimonialsWallDemo compact={compact} />;
    case "changelog-feed":
      return <ChangelogFeedDemo compact={compact} />;
    case "beam-flow":
      return (
        <BeamFlowDemo
          speed={values.speed !== undefined ? Number(values.speed) : 2.4}
          compact={compact}
        />
      );
    case "data-table":
      return (
        <DataTableDemo
          density={(values.density as DataTableDensity) ?? "default"}
          loading={Boolean(values.loading)}
          compact={compact}
        />
      );
    case "hero-showcase-scroll":
      return <HeroShowcaseScrollDemo compact={compact} />;
    case "hero-interactive-terminal":
      return <HeroInteractiveTerminalDemo compact={compact} />;
    case "logo-marquee-wall":
      return <LogoMarqueeWallDemo compact={compact} />;
    case "feature-scroll-story":
      return <FeatureScrollStoryDemo compact={compact} />;
    case "comparison-table-block":
      return <ComparisonTableBlockDemo compact={compact} />;
    case "cta-ambient-banner":
      return (
        <CtaAmbientBannerDemo
          surface={(values.surface as CtaSurface) ?? "paper"}
          effect={(values.effect as CtaEffect) ?? "both"}
          compact={compact}
        />
      );
    case "site-footer-matrix":
      return <SiteFooterMatrixDemo compact={compact} />;
    case "app-shell-sidebar":
      return <AppShellSidebarDemo compact={compact} />;
    case "analytics-dashboard-block":
      return <AnalyticsDashboardBlockDemo compact={compact} loading={Boolean(values.loading)} />;
    case "billing-subscription-block":
      return <BillingSubscriptionBlockDemo compact={compact} />;
    case "onboarding-wizard":
      return <OnboardingWizardDemo compact={compact} />;
    case "team-rbac-panel":
      return <TeamRbacPanelDemo compact={compact} />;
    case "audit-log-timeline":
      return <AuditLogTimelineDemo compact={compact} />;
    case "agent-chat-shell":
      return <AgentChatShellDemo compact={compact} />;
    case "workflow-node-canvas":
      return <WorkflowNodeCanvasDemo compact={compact} />;
    case "eval-benchmark-matrix":
      return <EvalBenchmarkMatrixDemo compact={compact} />;
    case "knowledge-base-manager":
      return <KnowledgeBaseManagerDemo compact={compact} />;
    case "voice-assistant-stage":
      return <VoiceAssistantStageDemo compact={compact} />;
    case "oriental-exhibition-hero":
      return <OrientalExhibitionHeroDemo compact={compact} />;
    case "artifact-collection-wall":
      return <ArtifactCollectionWallDemo compact={compact} />;
    case "craft-process-timeline":
      return <CraftProcessTimelineDemo compact={compact} />;
    case "atelier-editorial-split":
      return <AtelierEditorialSplitDemo compact={compact} />;
    default:
      return null;
  }
}
