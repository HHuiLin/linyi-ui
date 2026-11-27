"use client";

import dynamic from "next/dynamic";
import type { ThemeMode } from "@/components/app-provider";
import type { LiquidGlassButtonVariant } from "@/registry/motion/liquid-glass-button/component";
import { LiquidGlassButtonDemo } from "@/registry/motion/liquid-glass-button/demo";
import { BookshelfDemo } from "@/registry/motion/bookshelf/demo";
import { BeforeAfterSliderDemo } from "@/registry/motion/before-after-slider/demo";
import { AnodizedMetalCardDemo } from "@/registry/motion/anodized-metal-card/demo";
import { RefractionDockDemo } from "@/registry/motion/refraction-dock/demo";
import { SegmentedControlDemo } from "@/registry/motion/segmented-control/demo";
import { DropdownMenuDemo } from "@/registry/motion/dropdown-menu/demo";
import { TimelineDemo } from "@/registry/motion/timeline/demo";
import { AnimatedAlertDemo } from "@/registry/motion/animated-alert/demo";
import { CollapsibleDemo } from "@/registry/motion/collapsible/demo";
import { ArcPickerDemo } from "@/registry/motion/arc-picker/demo";
import { TiltCardDemo } from "@/registry/motion/tilt-card/demo";
import { ColorSelectorDemo } from "@/registry/motion/color-selector/demo";
import { PaginationDemo } from "@/registry/motion/pagination/demo";
import { AvatarGroupDemo } from "@/registry/motion/avatar-group/demo";
import { BreadcrumbDemo } from "@/registry/motion/breadcrumb/demo";
import { StepperDemo } from "@/registry/motion/stepper/demo";
import { NumberTickerDemo } from "@/registry/motion/number-ticker/demo";
import { ToastStackDemo } from "@/registry/motion/toast-stack/demo";
import { RangeSliderDemo } from "@/registry/motion/range-slider/demo";
import { AnimatedBadgeDemo } from "@/registry/motion/animated-badge/demo";
import { LiquidSwitchDemo } from "@/registry/motion/liquid-switch/demo";
import { ThemeToggleDemo } from "@/registry/motion/theme-toggle/demo";
import { DownloadButtonDemo } from "@/registry/motion/download-button/demo";
import { SoundPadDemo } from "@/registry/motion/sound-pad/demo";
import { HoldToConfirmDemo } from "@/registry/motion/hold-to-confirm/demo";
import { SparklineChartDemo } from "@/registry/motion/sparkline-chart/demo";
import type { ChartPeriod } from "@/registry/motion/sparkline-chart/component";
import { MorphingTextDemo } from "@/registry/motion/morphing-text/demo";
import { SwipeCardStackDemo } from "@/registry/motion/swipe-card-stack/demo";

const LiquidGlassLensDemo = dynamic(
  () =>
    import("@/registry/motion/liquid-glass-lens/demo").then((mod) => ({
      default: mod.LiquidGlassLensDemo,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[208px] rounded-well border border-line bg-well/60 flex items-center justify-center font-mono-num text-[11px] text-fg-muted">
        加载 WebGL 透镜...
      </div>
    ),
  }
);

export function MotionPreview({
  slug,
  values = {},
  compact = false,
  forcedTheme,
}: {
  slug: string;
  values?: Record<string, number | string | boolean>;
  compact?: boolean;
  forcedTheme?: ThemeMode;
}) {
  switch (slug) {
    case "liquid-glass-lens":
      return (
        <LiquidGlassLensDemo
          refract={Number(values.refract ?? 0.85)}
          disp={Number(values.disp ?? 0.75)}
          blur={Number(values.blur ?? 0.12)}
          bezel={Number(values.bezel ?? 24)}
          merge={values.merge !== false}
          compact={compact}
          forcedTheme={forcedTheme}
        />
      );
    case "liquid-glass-button":
      return (
        <LiquidGlassButtonDemo
          variant={(values.variant as LiquidGlassButtonVariant) ?? "accent"}
          radius={Number(values.radius ?? 32)}
          blur={Number(values.blur ?? 8)}
          sheen={values.sheen !== false}
          beam={values.beam !== false}
          compact={compact}
        />
      );
    case "bookshelf":
      return <BookshelfDemo compact={compact} />;
    case "before-after-slider":
      return <BeforeAfterSliderDemo compact={compact} />;
    case "anodized-metal-card":
      return (
        <AnodizedMetalCardDemo
          tilt={Number(values.tilt ?? 10)}
          sheen={Number(values.sheen ?? 0.8)}
          compact={compact}
        />
      );
    case "refraction-dock":
      return (
        <RefractionDockDemo
          magnify={Number(values.magnify ?? 1.38)}
          distance={Number(values.distance ?? 120)}
          compact={compact}
        />
      );
    case "segmented-control":
      return (
        <SegmentedControlDemo
          pillRadius={Number(values.pillRadius ?? 32)}
          showDot={values.showDot !== false}
          compact={compact}
        />
      );
    case "dropdown-menu":
      return <DropdownMenuDemo compact={compact} />;
    case "timeline":
      return <TimelineDemo compact={compact} />;
    case "animated-alert":
      return <AnimatedAlertDemo compact={compact} />;
    case "collapsible":
      return <CollapsibleDemo compact={compact} />;
    case "arc-picker":
      return <ArcPickerDemo compact={compact} />;
    case "tilt-card":
      return <TiltCardDemo maxTilt={Number(values.maxTilt ?? 12)} compact={compact} />;
    case "color-selector":
      return <ColorSelectorDemo compact={compact} />;
    case "pagination":
      return <PaginationDemo compact={compact} />;
    case "avatar-group":
      return <AvatarGroupDemo compact={compact} />;
    case "breadcrumb":
      return <BreadcrumbDemo compact={compact} />;
    case "stepper":
      return <StepperDemo compact={compact} />;
    case "number-ticker":
      return <NumberTickerDemo compact={compact} />;
    case "toast-stack":
      return <ToastStackDemo compact={compact} />;
    case "range-slider":
      return (
        <RangeSliderDemo
          step={values.step !== undefined ? Number(values.step) : 10}
          showLabels={values.showLabels !== false}
          compact={compact}
        />
      );
    case "animated-badge":
      return <AnimatedBadgeDemo compact={compact} />;
    case "liquid-switch":
      return <LiquidSwitchDemo compact={compact} />;
    case "theme-toggle":
      return <ThemeToggleDemo compact={compact} />;
    case "download-button":
      return (
        <DownloadButtonDemo
          sound={values.sound !== false}
          durationMs={values.durationMs !== undefined ? Number(values.durationMs) : 2000}
          compact={compact}
        />
      );
    case "sound-pad":
      return (
        <SoundPadDemo
          pitch={values.pitch !== undefined ? Number(values.pitch) : 1}
          compact={compact}
        />
      );
    case "hold-to-confirm":
      return (
        <HoldToConfirmDemo
          holdMs={values.holdMs !== undefined ? Number(values.holdMs) : 1100}
          tone={(values.tone as "danger" | "solid") ?? "danger"}
          compact={compact}
        />
      );
    case "sparkline-chart":
      return (
        <SparklineChartDemo
          period={(values.period as ChartPeriod) ?? "30d"}
          compact={compact}
        />
      );
    case "morphing-text":
      return (
        <MorphingTextDemo
          autoPlay={Boolean(values.autoPlay)}
          compact={compact}
        />
      );
    case "swipe-card-stack":
      return (
        <SwipeCardStackDemo
          threshold={values.threshold !== undefined ? Number(values.threshold) : 75}
          compact={compact}
        />
      );
    default:
      return null;
  }
}
