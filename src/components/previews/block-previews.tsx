"use client";

import { AIWorkspaceDemo } from "@/registry/blocks/ai-workspace/demo";
import { DualPricingDemo } from "@/registry/blocks/dual-pricing/demo";
import { BentoMetricsDemo } from "@/registry/blocks/bento-metrics/demo";
import { DynamicIslandDemo } from "@/registry/blocks/dynamic-island/demo";
import type { DynamicIslandMode } from "@/registry/blocks/dynamic-island/component";
import { CommandPaletteBlockDemo } from "@/registry/blocks/command-palette-block/demo";
import { NotificationStackDemo } from "@/registry/blocks/notification-stack/demo";
import { ProjectFolderDemo } from "@/registry/blocks/project-folder/demo";
import { FloatingActionBarDemo } from "@/registry/blocks/floating-action-bar/demo";
import { FileUploadDemo } from "@/registry/blocks/file-upload/demo";
import { OtpInputDemo } from "@/registry/blocks/otp-input/demo";
import { PricingMatrixDemo } from "@/registry/blocks/pricing-matrix/demo";
import { RoiCalculatorDemo } from "@/registry/blocks/roi-calculator/demo";
import { HeroSplitDemo } from "@/registry/blocks/hero-split/demo";
import { FeatureBentoDemo } from "@/registry/blocks/feature-bento/demo";
import { AuthCardDemo } from "@/registry/blocks/auth-card/demo";
import { SettingsPanelDemo } from "@/registry/blocks/settings-panel/demo";
import { TestimonialsWallDemo } from "@/registry/blocks/testimonials-wall/demo";
import { ChangelogFeedDemo } from "@/registry/blocks/changelog-feed/demo";
import { BeamFlowDemo } from "@/registry/blocks/beam-flow/demo";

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
    default:
      return null;
  }
}
