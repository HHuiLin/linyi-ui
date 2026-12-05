"use client";

import { bindDemo } from "./bind-demo";
import type { DynamicIslandMode } from "@/registry/blocks/dynamic-island/component";
import type { DataTableDensity } from "@/registry/blocks/data-table/component";
import type { CtaEffect, CtaSurface } from "@/registry/blocks/cta-ambient-banner/component";

// 每个演示独立拆分为按需代码块：详情页只下载当前组件，目录页只下载进入视口的卡片
const AIWorkspaceDemo = bindDemo(() => import("@/registry/blocks/ai-workspace/demo").then((m) => ({ default: m.AIWorkspaceDemo })));
const DualPricingDemo = bindDemo(() => import("@/registry/blocks/dual-pricing/demo").then((m) => ({ default: m.DualPricingDemo })));
const BentoMetricsDemo = bindDemo(() => import("@/registry/blocks/bento-metrics/demo").then((m) => ({ default: m.BentoMetricsDemo })));
const DynamicIslandDemo = bindDemo(() => import("@/registry/blocks/dynamic-island/demo").then((m) => ({ default: m.DynamicIslandDemo })));
const CommandPaletteBlockDemo = bindDemo(() => import("@/registry/blocks/command-palette-block/demo").then((m) => ({ default: m.CommandPaletteBlockDemo })));
const NotificationStackDemo = bindDemo(() => import("@/registry/blocks/notification-stack/demo").then((m) => ({ default: m.NotificationStackDemo })));
const ProjectFolderDemo = bindDemo(() => import("@/registry/blocks/project-folder/demo").then((m) => ({ default: m.ProjectFolderDemo })));
const FloatingActionBarDemo = bindDemo(() => import("@/registry/blocks/floating-action-bar/demo").then((m) => ({ default: m.FloatingActionBarDemo })));
const FileUploadDemo = bindDemo(() => import("@/registry/blocks/file-upload/demo").then((m) => ({ default: m.FileUploadDemo })));
const OtpInputDemo = bindDemo(() => import("@/registry/blocks/otp-input/demo").then((m) => ({ default: m.OtpInputDemo })));
const PricingMatrixDemo = bindDemo(() => import("@/registry/blocks/pricing-matrix/demo").then((m) => ({ default: m.PricingMatrixDemo })));
const RoiCalculatorDemo = bindDemo(() => import("@/registry/blocks/roi-calculator/demo").then((m) => ({ default: m.RoiCalculatorDemo })));
const HeroSplitDemo = bindDemo(() => import("@/registry/blocks/hero-split/demo").then((m) => ({ default: m.HeroSplitDemo })));
const FeatureBentoDemo = bindDemo(() => import("@/registry/blocks/feature-bento/demo").then((m) => ({ default: m.FeatureBentoDemo })));
const AuthCardDemo = bindDemo(() => import("@/registry/blocks/auth-card/demo").then((m) => ({ default: m.AuthCardDemo })));
const SettingsPanelDemo = bindDemo(() => import("@/registry/blocks/settings-panel/demo").then((m) => ({ default: m.SettingsPanelDemo })));
const TestimonialsWallDemo = bindDemo(() => import("@/registry/blocks/testimonials-wall/demo").then((m) => ({ default: m.TestimonialsWallDemo })));
const ChangelogFeedDemo = bindDemo(() => import("@/registry/blocks/changelog-feed/demo").then((m) => ({ default: m.ChangelogFeedDemo })));
const BeamFlowDemo = bindDemo(() => import("@/registry/blocks/beam-flow/demo").then((m) => ({ default: m.BeamFlowDemo })));
const DataTableDemo = bindDemo(() => import("@/registry/blocks/data-table/demo").then((m) => ({ default: m.DataTableDemo })));

const HeroShowcaseScrollDemo = bindDemo(() => import("@/registry/blocks/hero-showcase-scroll/demo").then((m) => ({ default: m.HeroShowcaseScrollDemo })));
const HeroInteractiveTerminalDemo = bindDemo(() => import("@/registry/blocks/hero-interactive-terminal/demo").then((m) => ({ default: m.HeroInteractiveTerminalDemo })));
const LogoMarqueeWallDemo = bindDemo(() => import("@/registry/blocks/logo-marquee-wall/demo").then((m) => ({ default: m.LogoMarqueeWallDemo })));
const FeatureScrollStoryDemo = bindDemo(() => import("@/registry/blocks/feature-scroll-story/demo").then((m) => ({ default: m.FeatureScrollStoryDemo })));
const ComparisonTableBlockDemo = bindDemo(() => import("@/registry/blocks/comparison-table-block/demo").then((m) => ({ default: m.ComparisonTableBlockDemo })));
const CtaAmbientBannerDemo = bindDemo(() => import("@/registry/blocks/cta-ambient-banner/demo").then((m) => ({ default: m.CtaAmbientBannerDemo })));
const NavbarBlockDemo = bindDemo(() => import("@/registry/blocks/navbar-block/demo").then((m) => ({ default: m.NavbarBlockDemo })));
const FaqSectionDemo = bindDemo(() => import("@/registry/blocks/faq-section/demo").then((m) => ({ default: m.FaqSectionDemo })));
const StatsSectionDemo = bindDemo(() => import("@/registry/blocks/stats-section/demo").then((m) => ({ default: m.StatsSectionDemo })));
const StepsSectionDemo = bindDemo(() => import("@/registry/blocks/steps-section/demo").then((m) => ({ default: m.StepsSectionDemo })));
const IntegrationsSectionDemo = bindDemo(() => import("@/registry/blocks/integrations-section/demo").then((m) => ({ default: m.IntegrationsSectionDemo })));
const TeamSectionDemo = bindDemo(() => import("@/registry/blocks/team-section/demo").then((m) => ({ default: m.TeamSectionDemo })));
const NewsletterSectionDemo = bindDemo(() => import("@/registry/blocks/newsletter-section/demo").then((m) => ({ default: m.NewsletterSectionDemo })));
const ContactSectionDemo = bindDemo(() => import("@/registry/blocks/contact-section/demo").then((m) => ({ default: m.ContactSectionDemo })));
const SecuritySectionDemo = bindDemo(() => import("@/registry/blocks/security-section/demo").then((m) => ({ default: m.SecuritySectionDemo })));
const SiteFooterMatrixDemo = bindDemo(() => import("@/registry/blocks/site-footer-matrix/demo").then((m) => ({ default: m.SiteFooterMatrixDemo })));

const AppShellSidebarDemo = bindDemo(() => import("@/registry/blocks/app-shell-sidebar/demo").then((m) => ({ default: m.AppShellSidebarDemo })));
const AnalyticsDashboardBlockDemo = bindDemo(() => import("@/registry/blocks/analytics-dashboard-block/demo").then((m) => ({ default: m.AnalyticsDashboardBlockDemo })));
const BillingSubscriptionBlockDemo = bindDemo(() => import("@/registry/blocks/billing-subscription-block/demo").then((m) => ({ default: m.BillingSubscriptionBlockDemo })));
const OnboardingWizardDemo = bindDemo(() => import("@/registry/blocks/onboarding-wizard/demo").then((m) => ({ default: m.OnboardingWizardDemo })));
const TeamRbacPanelDemo = bindDemo(() => import("@/registry/blocks/team-rbac-panel/demo").then((m) => ({ default: m.TeamRbacPanelDemo })));
const AuditLogTimelineDemo = bindDemo(() => import("@/registry/blocks/audit-log-timeline/demo").then((m) => ({ default: m.AuditLogTimelineDemo })));

const AgentChatShellDemo = bindDemo(() => import("@/registry/blocks/agent-chat-shell/demo").then((m) => ({ default: m.AgentChatShellDemo })));
const WorkflowNodeCanvasDemo = bindDemo(() => import("@/registry/blocks/workflow-node-canvas/demo").then((m) => ({ default: m.WorkflowNodeCanvasDemo })));
const EvalBenchmarkMatrixDemo = bindDemo(() => import("@/registry/blocks/eval-benchmark-matrix/demo").then((m) => ({ default: m.EvalBenchmarkMatrixDemo })));
const KnowledgeBaseManagerDemo = bindDemo(() => import("@/registry/blocks/knowledge-base-manager/demo").then((m) => ({ default: m.KnowledgeBaseManagerDemo })));
const VoiceAssistantStageDemo = bindDemo(() => import("@/registry/blocks/voice-assistant-stage/demo").then((m) => ({ default: m.VoiceAssistantStageDemo })));
const OrientalExhibitionHeroDemo = bindDemo(() => import("@/registry/blocks/oriental-exhibition-hero/demo").then((m) => ({ default: m.OrientalExhibitionHeroDemo })));
const ArtifactCollectionWallDemo = bindDemo(() => import("@/registry/blocks/artifact-collection-wall/demo").then((m) => ({ default: m.ArtifactCollectionWallDemo })));
const CraftProcessTimelineDemo = bindDemo(() => import("@/registry/blocks/craft-process-timeline/demo").then((m) => ({ default: m.CraftProcessTimelineDemo })));
const AtelierEditorialSplitDemo = bindDemo(() => import("@/registry/blocks/atelier-editorial-split/demo").then((m) => ({ default: m.AtelierEditorialSplitDemo })));

const MorphingSearchDemo = bindDemo(() => import("@/registry/blocks/morphing-search/demo").then((m) => ({ default: m.MorphingSearchDemo })));
const CardFolderDemo = bindDemo(() => import("@/registry/blocks/card-folder/demo").then((m) => ({ default: m.CardFolderDemo })));
const FeedbackWidgetDemo = bindDemo(() => import("@/registry/blocks/feedback-widget/demo").then((m) => ({ default: m.FeedbackWidgetDemo })));
const InfiniteMasonryDemo = bindDemo(() => import("@/registry/blocks/infinite-masonry/demo").then((m) => ({ default: m.InfiniteMasonryDemo })));
const AvailabilitySchedulerDemo = bindDemo(() => import("@/registry/blocks/availability-scheduler/demo").then((m) => ({ default: m.AvailabilitySchedulerDemo })));

const NotFoundBlockDemo = bindDemo(() => import("@/registry/blocks/not-found-block/demo").then((m) => ({ default: m.NotFoundBlockDemo })));
const FixturesBoardDemo = bindDemo(() => import("@/registry/blocks/fixtures-board/demo").then((m) => ({ default: m.FixturesBoardDemo })));
const PredictionMarketDemo = bindDemo(() => import("@/registry/blocks/prediction-market/demo").then((m) => ({ default: m.PredictionMarketDemo })));
const WalletCardDemo = bindDemo(() => import("@/registry/blocks/wallet-card/demo").then((m) => ({ default: m.WalletCardDemo })));
const TokenSwapDemo = bindDemo(() => import("@/registry/blocks/token-swap/demo").then((m) => ({ default: m.TokenSwapDemo })));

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
    case "navbar-block":
      return <NavbarBlockDemo compact={compact} />;
    case "faq-section":
      return <FaqSectionDemo compact={compact} />;
    case "stats-section":
      return <StatsSectionDemo compact={compact} />;
    case "steps-section":
      return <StepsSectionDemo compact={compact} />;
    case "integrations-section":
      return <IntegrationsSectionDemo compact={compact} />;
    case "team-section":
      return <TeamSectionDemo compact={compact} />;
    case "newsletter-section":
      return <NewsletterSectionDemo compact={compact} />;
    case "contact-section":
      return <ContactSectionDemo compact={compact} />;
    case "security-section":
      return <SecuritySectionDemo compact={compact} />;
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
    case "morphing-search":
      return <MorphingSearchDemo compact={compact} />;
    case "card-folder":
      return <CardFolderDemo compact={compact} />;
    case "feedback-widget":
      return (
        <FeedbackWidgetDemo
          outcome={(values.outcome as "success" | "failure") ?? "success"}
          position={(values.position as "bottom-right" | "bottom-left") ?? "bottom-right"}
          compact={compact}
        />
      );
    case "infinite-masonry":
      return <InfiniteMasonryDemo failOnce={values.failOnce === true} compact={compact} />;
    case "availability-scheduler":
      return <AvailabilitySchedulerDemo step={(values.step as string) ?? "30"} compact={compact} />;
    case "not-found-block":
      return <NotFoundBlockDemo variant={(values.variant as "scramble" | "spotlight" | "terminal") ?? "scramble"} compact={compact} />;
    case "fixtures-board":
      return <FixturesBoardDemo compact={compact} />;
    case "prediction-market":
      return <PredictionMarketDemo compact={compact} />;
    case "wallet-card":
      return <WalletCardDemo compact={compact} />;
    case "token-swap":
      return <TokenSwapDemo compact={compact} />;
    default:
      return null;
  }
}
