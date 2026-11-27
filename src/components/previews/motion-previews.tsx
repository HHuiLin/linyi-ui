"use client";

import dynamic from "next/dynamic";
import { PreviewFallback } from "./preview-fallback";
import type { ThemeMode } from "@/components/app-provider";
import type { LiquidGlassButtonVariant } from "@/registry/motion/liquid-glass-button/component";
import type { ChartPeriod } from "@/registry/motion/sparkline-chart/component";

// 每个演示独立拆分为按需代码块：详情页只下载当前组件，目录页只下载进入视口的卡片
const LiquidGlassButtonDemo = dynamic(
  () => import("@/registry/motion/liquid-glass-button/demo").then((m) => ({ default: m.LiquidGlassButtonDemo })),
  { loading: PreviewFallback }
);
const BookshelfDemo = dynamic(
  () => import("@/registry/motion/bookshelf/demo").then((m) => ({ default: m.BookshelfDemo })),
  { loading: PreviewFallback }
);
const BeforeAfterSliderDemo = dynamic(
  () => import("@/registry/motion/before-after-slider/demo").then((m) => ({ default: m.BeforeAfterSliderDemo })),
  { loading: PreviewFallback }
);
const AnodizedMetalCardDemo = dynamic(
  () => import("@/registry/motion/anodized-metal-card/demo").then((m) => ({ default: m.AnodizedMetalCardDemo })),
  { loading: PreviewFallback }
);
const RefractionDockDemo = dynamic(
  () => import("@/registry/motion/refraction-dock/demo").then((m) => ({ default: m.RefractionDockDemo })),
  { loading: PreviewFallback }
);
const SegmentedControlDemo = dynamic(
  () => import("@/registry/motion/segmented-control/demo").then((m) => ({ default: m.SegmentedControlDemo })),
  { loading: PreviewFallback }
);
const DropdownMenuDemo = dynamic(
  () => import("@/registry/motion/dropdown-menu/demo").then((m) => ({ default: m.DropdownMenuDemo })),
  { loading: PreviewFallback }
);
const TimelineDemo = dynamic(
  () => import("@/registry/motion/timeline/demo").then((m) => ({ default: m.TimelineDemo })),
  { loading: PreviewFallback }
);
const AnimatedAlertDemo = dynamic(
  () => import("@/registry/motion/animated-alert/demo").then((m) => ({ default: m.AnimatedAlertDemo })),
  { loading: PreviewFallback }
);
const CollapsibleDemo = dynamic(
  () => import("@/registry/motion/collapsible/demo").then((m) => ({ default: m.CollapsibleDemo })),
  { loading: PreviewFallback }
);
const ArcPickerDemo = dynamic(
  () => import("@/registry/motion/arc-picker/demo").then((m) => ({ default: m.ArcPickerDemo })),
  { loading: PreviewFallback }
);
const TiltCardDemo = dynamic(
  () => import("@/registry/motion/tilt-card/demo").then((m) => ({ default: m.TiltCardDemo })),
  { loading: PreviewFallback }
);
const ColorSelectorDemo = dynamic(
  () => import("@/registry/motion/color-selector/demo").then((m) => ({ default: m.ColorSelectorDemo })),
  { loading: PreviewFallback }
);
const PaginationDemo = dynamic(
  () => import("@/registry/motion/pagination/demo").then((m) => ({ default: m.PaginationDemo })),
  { loading: PreviewFallback }
);
const AvatarGroupDemo = dynamic(
  () => import("@/registry/motion/avatar-group/demo").then((m) => ({ default: m.AvatarGroupDemo })),
  { loading: PreviewFallback }
);
const BreadcrumbDemo = dynamic(
  () => import("@/registry/motion/breadcrumb/demo").then((m) => ({ default: m.BreadcrumbDemo })),
  { loading: PreviewFallback }
);
const StepperDemo = dynamic(
  () => import("@/registry/motion/stepper/demo").then((m) => ({ default: m.StepperDemo })),
  { loading: PreviewFallback }
);
const NumberTickerDemo = dynamic(
  () => import("@/registry/motion/number-ticker/demo").then((m) => ({ default: m.NumberTickerDemo })),
  { loading: PreviewFallback }
);
const ToastStackDemo = dynamic(
  () => import("@/registry/motion/toast-stack/demo").then((m) => ({ default: m.ToastStackDemo })),
  { loading: PreviewFallback }
);
const RangeSliderDemo = dynamic(
  () => import("@/registry/motion/range-slider/demo").then((m) => ({ default: m.RangeSliderDemo })),
  { loading: PreviewFallback }
);
const AnimatedBadgeDemo = dynamic(
  () => import("@/registry/motion/animated-badge/demo").then((m) => ({ default: m.AnimatedBadgeDemo })),
  { loading: PreviewFallback }
);
const LiquidSwitchDemo = dynamic(
  () => import("@/registry/motion/liquid-switch/demo").then((m) => ({ default: m.LiquidSwitchDemo })),
  { loading: PreviewFallback }
);
const ThemeToggleDemo = dynamic(
  () => import("@/registry/motion/theme-toggle/demo").then((m) => ({ default: m.ThemeToggleDemo })),
  { loading: PreviewFallback }
);
const DownloadButtonDemo = dynamic(
  () => import("@/registry/motion/download-button/demo").then((m) => ({ default: m.DownloadButtonDemo })),
  { loading: PreviewFallback }
);
const SoundPadDemo = dynamic(
  () => import("@/registry/motion/sound-pad/demo").then((m) => ({ default: m.SoundPadDemo })),
  { loading: PreviewFallback }
);
const HoldToConfirmDemo = dynamic(
  () => import("@/registry/motion/hold-to-confirm/demo").then((m) => ({ default: m.HoldToConfirmDemo })),
  { loading: PreviewFallback }
);
const SparklineChartDemo = dynamic(
  () => import("@/registry/motion/sparkline-chart/demo").then((m) => ({ default: m.SparklineChartDemo })),
  { loading: PreviewFallback }
);
const MorphingTextDemo = dynamic(
  () => import("@/registry/motion/morphing-text/demo").then((m) => ({ default: m.MorphingTextDemo })),
  { loading: PreviewFallback }
);
const SwipeCardStackDemo = dynamic(
  () => import("@/registry/motion/swipe-card-stack/demo").then((m) => ({ default: m.SwipeCardStackDemo })),
  { loading: PreviewFallback }
);
const BarChartDemo = dynamic(
  () => import("@/registry/motion/bar-chart/demo").then((m) => ({ default: m.BarChartDemo })),
  { loading: PreviewFallback }
);
const AreaChartDemo = dynamic(
  () => import("@/registry/motion/area-chart/demo").then((m) => ({ default: m.AreaChartDemo })),
  { loading: PreviewFallback }
);
const DonutChartDemo = dynamic(
  () => import("@/registry/motion/donut-chart/demo").then((m) => ({ default: m.DonutChartDemo })),
  { loading: PreviewFallback }
);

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
    case "bar-chart":
      return (
        <BarChartDemo
          layout={(values.layout as "grouped" | "stacked") ?? "grouped"}
          showGrid={values.showGrid !== false}
          compact={compact}
        />
      );
    case "area-chart":
      return (
        <AreaChartDemo
          smooth={values.smooth !== false}
          showGrid={values.showGrid !== false}
          compact={compact}
        />
      );
    case "donut-chart":
      return (
        <DonutChartDemo
          thickness={values.thickness !== undefined ? Number(values.thickness) : 20}
          showLegend={values.showLegend !== false}
          compact={compact}
        />
      );
    default:
      return null;
  }
}
