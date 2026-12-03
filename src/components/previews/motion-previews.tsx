"use client";

import { bindDemo } from "./bind-demo";
import type { ThemeMode } from "@/components/app-provider";
import type { LiquidGlassButtonVariant } from "@/registry/motion/liquid-glass-button/component";
import type { ChartPeriod } from "@/registry/motion/sparkline-chart/component";
import type { ScrollProgressProps } from "@/registry/motion/scroll-progress/component";

// 每个演示独立拆分为按需代码块：详情页只下载当前组件，目录页只下载进入视口的卡片
const LiquidGlassButtonDemo = bindDemo(() => import("@/registry/motion/liquid-glass-button/demo").then((m) => ({ default: m.LiquidGlassButtonDemo })));
const BookshelfDemo = bindDemo(() => import("@/registry/motion/bookshelf/demo").then((m) => ({ default: m.BookshelfDemo })));
const BeforeAfterSliderDemo = bindDemo(() => import("@/registry/motion/before-after-slider/demo").then((m) => ({ default: m.BeforeAfterSliderDemo })));
const AnodizedMetalCardDemo = bindDemo(() => import("@/registry/motion/anodized-metal-card/demo").then((m) => ({ default: m.AnodizedMetalCardDemo })));
const RefractionDockDemo = bindDemo(() => import("@/registry/motion/refraction-dock/demo").then((m) => ({ default: m.RefractionDockDemo })));
const SegmentedControlDemo = bindDemo(() => import("@/registry/motion/segmented-control/demo").then((m) => ({ default: m.SegmentedControlDemo })));
const DropdownMenuDemo = bindDemo(() => import("@/registry/motion/dropdown-menu/demo").then((m) => ({ default: m.DropdownMenuDemo })));
const TimelineDemo = bindDemo(() => import("@/registry/motion/timeline/demo").then((m) => ({ default: m.TimelineDemo })));
const AnimatedAlertDemo = bindDemo(() => import("@/registry/motion/animated-alert/demo").then((m) => ({ default: m.AnimatedAlertDemo })));
const CollapsibleDemo = bindDemo(() => import("@/registry/motion/collapsible/demo").then((m) => ({ default: m.CollapsibleDemo })));
const ArcPickerDemo = bindDemo(() => import("@/registry/motion/arc-picker/demo").then((m) => ({ default: m.ArcPickerDemo })));
const TiltCardDemo = bindDemo(() => import("@/registry/motion/tilt-card/demo").then((m) => ({ default: m.TiltCardDemo })));
const ColorSelectorDemo = bindDemo(() => import("@/registry/motion/color-selector/demo").then((m) => ({ default: m.ColorSelectorDemo })));
const PaginationDemo = bindDemo(() => import("@/registry/motion/pagination/demo").then((m) => ({ default: m.PaginationDemo })));
const AvatarGroupDemo = bindDemo(() => import("@/registry/motion/avatar-group/demo").then((m) => ({ default: m.AvatarGroupDemo })));
const BreadcrumbDemo = bindDemo(() => import("@/registry/motion/breadcrumb/demo").then((m) => ({ default: m.BreadcrumbDemo })));
const StepperDemo = bindDemo(() => import("@/registry/motion/stepper/demo").then((m) => ({ default: m.StepperDemo })));
const NumberTickerDemo = bindDemo(() => import("@/registry/motion/number-ticker/demo").then((m) => ({ default: m.NumberTickerDemo })));
const ToastStackDemo = bindDemo(() => import("@/registry/motion/toast-stack/demo").then((m) => ({ default: m.ToastStackDemo })));
const RangeSliderDemo = bindDemo(() => import("@/registry/motion/range-slider/demo").then((m) => ({ default: m.RangeSliderDemo })));
const AnimatedBadgeDemo = bindDemo(() => import("@/registry/motion/animated-badge/demo").then((m) => ({ default: m.AnimatedBadgeDemo })));
const LiquidSwitchDemo = bindDemo(() => import("@/registry/motion/liquid-switch/demo").then((m) => ({ default: m.LiquidSwitchDemo })));
const ThemeToggleDemo = bindDemo(() => import("@/registry/motion/theme-toggle/demo").then((m) => ({ default: m.ThemeToggleDemo })));
const DownloadButtonDemo = bindDemo(() => import("@/registry/motion/download-button/demo").then((m) => ({ default: m.DownloadButtonDemo })));
const SoundPadDemo = bindDemo(() => import("@/registry/motion/sound-pad/demo").then((m) => ({ default: m.SoundPadDemo })));
const HoldToConfirmDemo = bindDemo(() => import("@/registry/motion/hold-to-confirm/demo").then((m) => ({ default: m.HoldToConfirmDemo })));
const SparklineChartDemo = bindDemo(() => import("@/registry/motion/sparkline-chart/demo").then((m) => ({ default: m.SparklineChartDemo })));
const MorphingTextDemo = bindDemo(() => import("@/registry/motion/morphing-text/demo").then((m) => ({ default: m.MorphingTextDemo })));
const SwipeCardStackDemo = bindDemo(() => import("@/registry/motion/swipe-card-stack/demo").then((m) => ({ default: m.SwipeCardStackDemo })));
const BarChartDemo = bindDemo(() => import("@/registry/motion/bar-chart/demo").then((m) => ({ default: m.BarChartDemo })));
const AreaChartDemo = bindDemo(() => import("@/registry/motion/area-chart/demo").then((m) => ({ default: m.AreaChartDemo })));
const DonutChartDemo = bindDemo(() => import("@/registry/motion/donut-chart/demo").then((m) => ({ default: m.DonutChartDemo })));

const LiquidGlassLensDemo = bindDemo(
  () =>
    import("@/registry/motion/liquid-glass-lens/demo").then((mod) => ({
      default: mod.LiquidGlassLensDemo,
    })),
  { ssr: false },
);

const TextShimmerDemo = bindDemo(() => import("@/registry/motion/text-shimmer/demo").then((m) => ({ default: m.TextShimmerDemo })));

const TextScrambleDemo = bindDemo(() => import("@/registry/motion/text-scramble/demo").then((m) => ({ default: m.TextScrambleDemo })));

const WordRotateDemo = bindDemo(() => import("@/registry/motion/word-rotate/demo").then((m) => ({ default: m.WordRotateDemo })));

const ScrollTextRevealDemo = bindDemo(() => import("@/registry/motion/scroll-text-reveal/demo").then((m) => ({ default: m.ScrollTextRevealDemo })));

const MarqueeDemo = bindDemo(() => import("@/registry/motion/marquee/demo").then((m) => ({ default: m.MarqueeDemo })));

const ScrollProgressDemo = bindDemo(() => import("@/registry/motion/scroll-progress/demo").then((m) => ({ default: m.ScrollProgressDemo })));

const StickyScrollRevealDemo = bindDemo(() => import("@/registry/motion/sticky-scroll-reveal/demo").then((m) => ({ default: m.StickyScrollRevealDemo })));

const MorphingDialogDemo = bindDemo(() => import("@/registry/motion/morphing-dialog/demo").then((m) => ({ default: m.MorphingDialogDemo })));

const SpotlightCardDemo = bindDemo(() => import("@/registry/motion/spotlight-card/demo").then((m) => ({ default: m.SpotlightCardDemo })));

const BorderBeamDemo = bindDemo(() => import("@/registry/motion/border-beam/demo").then((m) => ({ default: m.BorderBeamDemo })));

const MagneticButtonDemo = bindDemo(() => import("@/registry/motion/magnetic-button/demo").then((m) => ({ default: m.MagneticButtonDemo })));

const DeviceMockupDemo = bindDemo(() => import("@/registry/motion/device-mockup/demo").then((m) => ({ default: m.DeviceMockupDemo })));

const AnimatedListDemo = bindDemo(() => import("@/registry/motion/animated-list/demo").then((m) => ({ default: m.AnimatedListDemo })));

const BloomMenuDemo = bindDemo(() => import("@/registry/motion/bloom-menu/demo").then((m) => ({ default: m.BloomMenuDemo })));

const KanbanBoardDemo = bindDemo(() => import("@/registry/motion/kanban-board/demo").then((m) => ({ default: m.KanbanBoardDemo })));

const FunnelChartDemo = bindDemo(() => import("@/registry/motion/funnel-chart/demo").then((m) => ({ default: m.FunnelChartDemo })));

const WheelPickerDemo = bindDemo(() => import("@/registry/motion/wheel-picker/demo").then((m) => ({ default: m.WheelPickerDemo })));

const SortableStackDemo = bindDemo(() => import("@/registry/motion/sortable-stack/demo").then((m) => ({ default: m.SortableStackDemo })));

const PullToRefreshDemo = bindDemo(() => import("@/registry/motion/pull-to-refresh/demo").then((m) => ({ default: m.PullToRefreshDemo })));

const BouncyAccordionDemo = bindDemo(() => import("@/registry/motion/bouncy-accordion/demo").then((m) => ({ default: m.BouncyAccordionDemo })));

const CopyButtonDemo = bindDemo(() => import("@/registry/motion/copy-button/demo").then((m) => ({ default: m.CopyButtonDemo })));

const SendButtonDemo = bindDemo(() => import("@/registry/motion/send-button/demo").then((m) => ({ default: m.SendButtonDemo })));

const NotificationBellDemo = bindDemo(() => import("@/registry/motion/notification-bell/demo").then((m) => ({ default: m.NotificationBellDemo })));

const QrCodeDemo = bindDemo(() => import("@/registry/motion/qr-code/demo").then((m) => ({ default: m.QrCodeDemo })));

const PreviewRailDemo = bindDemo(() => import("@/registry/motion/preview-rail/demo").then((m) => ({ default: m.PreviewRailDemo })));

const CylinderCarouselDemo = bindDemo(() => import("@/registry/motion/cylinder-carousel/demo").then((m) => ({ default: m.CylinderCarouselDemo })));

const ShaderBackgroundDemo = bindDemo(() => import("@/registry/motion/shader-background/demo").then((m) => ({ default: m.ShaderBackgroundDemo })));
const WaveRevealDemo = bindDemo(() => import("@/registry/motion/wave-reveal/demo").then((m) => ({ default: m.WaveRevealDemo })));
const ActionSwapDemo = bindDemo(() => import("@/registry/motion/action-swap/demo").then((m) => ({ default: m.ActionSwapDemo })));
const ExpandableControlDemo = bindDemo(() => import("@/registry/motion/expandable-control/demo").then((m) => ({ default: m.ExpandableControlDemo })));
const ArrowCtaButtonDemo = bindDemo(() => import("@/registry/motion/arrow-cta-button/demo").then((m) => ({ default: m.ArrowCtaButtonDemo })));
const MorphingTabsDemo = bindDemo(() => import("@/registry/motion/morphing-tabs/demo").then((m) => ({ default: m.MorphingTabsDemo })));
const BounceSidebarDemo = bindDemo(() => import("@/registry/motion/bounce-sidebar/demo").then((m) => ({ default: m.BounceSidebarDemo })));
const SwipeableListDemo = bindDemo(() => import("@/registry/motion/swipeable-list/demo").then((m) => ({ default: m.SwipeableListDemo })));
const OverflowActionsDemo = bindDemo(() => import("@/registry/motion/overflow-actions/demo").then((m) => ({ default: m.OverflowActionsDemo })));
const CardDealerDemo = bindDemo(() => import("@/registry/motion/card-dealer/demo").then((m) => ({ default: m.CardDealerDemo })));
const LikeButtonDemo = bindDemo(() => import("@/registry/motion/like-button/demo").then((m) => ({ default: m.LikeButtonDemo })));
const BookmarkButtonDemo = bindDemo(() => import("@/registry/motion/bookmark-button/demo").then((m) => ({ default: m.BookmarkButtonDemo })));
const UpvoteButtonDemo = bindDemo(() => import("@/registry/motion/upvote-button/demo").then((m) => ({ default: m.UpvoteButtonDemo })));
const FollowButtonDemo = bindDemo(() => import("@/registry/motion/follow-button/demo").then((m) => ({ default: m.FollowButtonDemo })));
const CartButtonDemo = bindDemo(() => import("@/registry/motion/cart-button/demo").then((m) => ({ default: m.CartButtonDemo })));
const DeleteButtonDemo = bindDemo(() => import("@/registry/motion/delete-button/demo").then((m) => ({ default: m.DeleteButtonDemo })));
const RefreshButtonDemo = bindDemo(() => import("@/registry/motion/refresh-button/demo").then((m) => ({ default: m.RefreshButtonDemo })));
const ShareButtonDemo = bindDemo(() => import("@/registry/motion/share-button/demo").then((m) => ({ default: m.ShareButtonDemo })));
const MuteToggleDemo = bindDemo(() => import("@/registry/motion/mute-toggle/demo").then((m) => ({ default: m.MuteToggleDemo })));
const LockToggleDemo = bindDemo(() => import("@/registry/motion/lock-toggle/demo").then((m) => ({ default: m.LockToggleDemo })));
const StatusIconDemo = bindDemo(() => import("@/registry/motion/status-icon/demo").then((m) => ({ default: m.StatusIconDemo })));
const MessageStatusDemo = bindDemo(() => import("@/registry/motion/message-status/demo").then((m) => ({ default: m.MessageStatusDemo })));
const ReactionPickerDemo = bindDemo(() => import("@/registry/motion/reaction-picker/demo").then((m) => ({ default: m.ReactionPickerDemo })));
const PollVoteDemo = bindDemo(() => import("@/registry/motion/poll-vote/demo").then((m) => ({ default: m.PollVoteDemo })));
const ConfettiBurstDemo = bindDemo(() => import("@/registry/motion/confetti-burst/demo").then((m) => ({ default: m.ConfettiBurstDemo })));
const ClickBurstDemo = bindDemo(() => import("@/registry/motion/click-burst/demo").then((m) => ({ default: m.ClickBurstDemo })));
const UptimeBarDemo = bindDemo(() => import("@/registry/motion/uptime-bar/demo").then((m) => ({ default: m.UptimeBarDemo })));
const CandlestickChartDemo = bindDemo(() => import("@/registry/motion/candlestick-chart/demo").then((m) => ({ default: m.CandlestickChartDemo })));
const OrderBookDemo = bindDemo(() => import("@/registry/motion/order-book/demo").then((m) => ({ default: m.OrderBookDemo })));
const DepthHeatmapDemo = bindDemo(() => import("@/registry/motion/depth-heatmap/demo").then((m) => ({ default: m.DepthHeatmapDemo })));
const VolumeProfileDemo = bindDemo(() => import("@/registry/motion/volume-profile/demo").then((m) => ({ default: m.VolumeProfileDemo })));
const TargetFanChartDemo = bindDemo(() => import("@/registry/motion/target-fan-chart/demo").then((m) => ({ default: m.TargetFanChartDemo })));
const LineChartDemo = bindDemo(() => import("@/registry/motion/line-chart/demo").then((m) => ({ default: m.LineChartDemo })));
const SankeyChartDemo = bindDemo(() => import("@/registry/motion/sankey-chart/demo").then((m) => ({ default: m.SankeyChartDemo })));
const TreemapChartDemo = bindDemo(() => import("@/registry/motion/treemap-chart/demo").then((m) => ({ default: m.TreemapChartDemo })));
const HeatCalendarDemo = bindDemo(() => import("@/registry/motion/heat-calendar/demo").then((m) => ({ default: m.HeatCalendarDemo })));
const ReturnsCalendarDemo = bindDemo(() => import("@/registry/motion/returns-calendar/demo").then((m) => ({ default: m.ReturnsCalendarDemo })));
const BumpChartDemo = bindDemo(() => import("@/registry/motion/bump-chart/demo").then((m) => ({ default: m.BumpChartDemo })));
const CompositionChartDemo = bindDemo(() => import("@/registry/motion/composition-chart/demo").then((m) => ({ default: m.CompositionChartDemo })));

const ImageViewerDemo = bindDemo(() => import("@/registry/motion/image-viewer/demo").then((m) => ({ default: m.ImageViewerDemo })));

export function MotionPreview({
  slug,
  values = {},
  compact = false,
  stage = false,
  forcedTheme,
}: {
  slug: string;
  values?: Record<string, number | string | boolean>;
  compact?: boolean;
  stage?: boolean;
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
          stage={stage}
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
      return <BookshelfDemo compact={compact} stage={stage} />;
    case "before-after-slider":
      return <BeforeAfterSliderDemo compact={compact} stage={stage} />;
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
          durationMs={values.durationMs !== undefined ? Number(values.durationMs) : 2000}
          compact={compact}
        />
      );
    case "sound-pad":
      return (
        <SoundPadDemo
          pitch={values.pitch !== undefined ? Number(values.pitch) : 1}
          compact={compact}
          stage={stage}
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
          stage={stage}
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
    case "text-shimmer":
      return <TextShimmerDemo duration={Number(values.duration ?? 2)} spread={Number(values.spread ?? 2)} compact={compact} />;
    case "text-scramble":
      return <TextScrambleDemo trigger={(values.trigger as "hover" | "mount" | "manual") ?? "hover"} duration={Number(values.duration ?? 800)} compact={compact} />;
    case "word-rotate":
      return <WordRotateDemo interval={Number(values.interval ?? 2400)} compact={compact} />;
    case "scroll-text-reveal":
      return <ScrollTextRevealDemo dimOpacity={Number(values.dimOpacity ?? 0.18)} compact={compact} />;
    case "marquee":
      return <MarqueeDemo direction={(values.direction as "horizontal" | "vertical") ?? "horizontal"} reverse={Boolean(values.reverse)} pauseOnHover={values.pauseOnHover !== false} speed={Number(values.speed ?? 40)} compact={compact} />;
    case "scroll-progress":
      return <ScrollProgressDemo tone={(values.tone as ScrollProgressProps["tone"]) ?? "accent"} thickness={(values.thickness as ScrollProgressProps["thickness"]) ?? "regular"} instant={Boolean(values.instant)} compact={compact} />;
    case "sticky-scroll-reveal":
      return <StickyScrollRevealDemo compact={compact} />;
    case "morphing-dialog":
      return <MorphingDialogDemo compact={compact} />;
    case "spotlight-card":
      return <SpotlightCardDemo variant={(values.variant as "surface" | "well" | "ink") ?? "surface"} size={Number(values.size ?? 320)} borderGlow={values.borderGlow !== false} compact={compact} />;
    case "border-beam":
      return <BorderBeamDemo size={Number(values.size ?? 72)} duration={Number(values.duration ?? 6)} dual={values.dual !== false} compact={compact} />;
    case "magnetic-button":
      return <MagneticButtonDemo strength={Number(values.strength ?? 0.35)} max={Number(values.max ?? 8)} compact={compact} />;
    case "device-mockup":
      return <DeviceMockupDemo variant={(values.variant as "browser" | "mobile" | "terminal") ?? "browser"} compact={compact} />;
    case "animated-list":
      return <AnimatedListDemo interval={Number(values.interval ?? 1600)} compact={compact} />;
    case "bloom-menu":
      return <BloomMenuDemo layout={(values.layout as "arc" | "circle") ?? "arc"} radius={Number(values.radius ?? 76)} compact={compact} />;
    case "kanban-board":
      return <KanbanBoardDemo columnWidth={Number(values.columnWidth ?? 220)} compact={compact} />;
    case "funnel-chart":
      return <FunnelChartDemo variant={(values.variant as "surface" | "well") ?? "surface"} rowHeight={Number(values.rowHeight ?? 44)} compact={compact} />;
    case "wheel-picker":
      return <WheelPickerDemo compact={compact} />;
    case "sortable-stack":
      return <SortableStackDemo compact={compact} />;
    case "pull-to-refresh":
      return <PullToRefreshDemo threshold={Number(values.threshold ?? 76)} compact={compact} />;
    case "bouncy-accordion":
      return <BouncyAccordionDemo collapsible={values.collapsible !== false} compact={compact} />;
    case "copy-button":
      return <CopyButtonDemo showLabel={values.showLabel !== false} compact={compact} />;
    case "send-button":
      return <SendButtonDemo compact={compact} />;
    case "notification-bell":
      return <NotificationBellDemo compact={compact} />;
    case "qr-code":
      return <QrCodeDemo animation={(values.animation as "ripple" | "scan") ?? "ripple"} seal={values.seal !== false} compact={compact} />;
    case "preview-rail":
      return <PreviewRailDemo orientation={(values.orientation as "vertical" | "horizontal") ?? "vertical"} highlightActive={values.highlightActive !== false} compact={compact} />;
    case "cylinder-carousel":
      return <CylinderCarouselDemo side={(values.side as "outside" | "inside") ?? "outside"} autoPlay={values.autoPlay !== false} compact={compact} />;
    case "shader-background":
      return <ShaderBackgroundDemo speed={Number(values.speed ?? 0.35)} density={Number(values.density ?? 0.5)} accent={values.accent !== false} compact={compact} />;
    case "wave-reveal":
      return <WaveRevealDemo duration={Number(values.duration ?? 900)} amplitude={Number(values.amplitude ?? 10)} compact={compact} />;
    case "image-viewer":
      return <ImageViewerDemo loop={Boolean(values.loop)} zoomScale={Number(values.zoomScale ?? 2)} compact={compact} />;
    case "action-swap":
      return <ActionSwapDemo animation={(values.animation as "blur" | "roll" | "cascade") ?? "blur"} compact={compact} />;
    case "expandable-control":
      return <ExpandableControlDemo collapseOnAction={values.collapseOnAction !== false} compact={compact} />;
    case "arrow-cta-button":
      return <ArrowCtaButtonDemo tone={(values.tone as "ink" | "seal") ?? "ink"} compact={compact} />;
    case "morphing-tabs":
      return <MorphingTabsDemo closable={values.closable !== false} compact={compact} />;
    case "bounce-sidebar":
      return <BounceSidebarDemo orientation={(values.orientation as "vertical" | "horizontal") ?? "vertical"} tone={(values.tone as "accent" | "seal") ?? "accent"} compact={compact} />;
    case "swipeable-list":
      return <SwipeableListDemo fullSwipe={values.fullSwipe !== false} compact={compact} />;
    case "overflow-actions":
      return <OverflowActionsDemo autoCollapse={values.autoCollapse !== false} compact={compact} />;
    case "card-dealer":
      return <CardDealerDemo spread={Number(values.spread ?? 46)} compact={compact} />;
    case "like-button":
      return (
        <LikeButtonDemo
          showCount={values.showCount !== false}
          compact={compact}
        />
      );
    case "bookmark-button":
      return (
        <BookmarkButtonDemo
          showLabel={values.showLabel !== false}
          compact={compact}
        />
      );
    case "upvote-button":
      return (
        <UpvoteButtonDemo
          orientation={(values.orientation as "horizontal" | "vertical") ?? "horizontal"}
          compact={compact}
        />
      );
    case "follow-button":
      return (
        <FollowButtonDemo
          compact={compact}
        />
      );
    case "cart-button":
      return (
        <CartButtonDemo
          tone={(values.tone as "accent" | "ink") ?? "accent"}
          fullWidth={Boolean(values.fullWidth)}
          compact={compact}
        />
      );
    case "delete-button":
      return (
        <DeleteButtonDemo
          compact={compact}
        />
      );
    case "refresh-button":
      return (
        <RefreshButtonDemo
          showLabel={values.showLabel !== false}
          compact={compact}
        />
      );
    case "share-button":
      return (
        <ShareButtonDemo
          arcDirection={(values.arcDirection as "up" | "down") ?? "up"}
          compact={compact}
        />
      );
    case "mute-toggle":
      return (
        <MuteToggleDemo
          variant={(values.variant as "outline" | "ghost") ?? "outline"}
          slashTone={(values.slashTone as "muted" | "accent" | "danger") ?? "accent"}
          compact={compact}
        />
      );
    case "lock-toggle":
      return (
        <LockToggleDemo
          showLabel={values.showLabel !== false}
          compact={compact}
        />
      );
    case "status-icon":
      return (
        <StatusIconDemo
          live={Boolean(values.live)}
          compact={compact}
        />
      );
    case "message-status":
      return (
        <MessageStatusDemo
          showLabel={values.showLabel !== false}
          readTone={(values.readTone as "accent" | "info") ?? "accent"}
          compact={compact}
        />
      );
    case "reaction-picker":
      return (
        <ReactionPickerDemo
          showCount={values.showCount !== false}
          compact={compact}
        />
      );
    case "poll-vote":
      return (
        <PollVoteDemo
          allowChange={values.allowChange !== false}
          allowClear={Boolean(values.allowClear)}
          compact={compact}
        />
      );
    case "confetti-burst":
      return (
        <ConfettiBurstDemo
          count={Number(values.count ?? 80)}
          spread={Number(values.spread ?? 70)}
          compact={compact}
        />
      );
    case "click-burst":
      return (
        <ClickBurstDemo
          origin={(values.origin as "pointer" | "center") ?? "pointer"}
          radius={Number(values.radius ?? 34)}
          compact={compact}
        />
      );
    case "line-chart":
      return (
        <LineChartDemo
          curve={(values.curve as "smooth" | "linear" | "step") ?? "smooth"}
          area={Boolean(values.area)}
          compact={compact}
        />
      );
    case "sankey-chart":
      return <SankeyChartDemo showValues={values.showValues !== false} compact={compact} />;
    case "treemap-chart":
      return <TreemapChartDemo compact={compact} />;
    case "heat-calendar":
      return <HeatCalendarDemo colorIndex={Number(values.colorIndex ?? 2)} compact={compact} />;
    case "returns-calendar":
      return <ReturnsCalendarDemo trend={(values.trend as "red-up" | "green-up") ?? "red-up"} compact={compact} />;
    case "bump-chart":
      return <BumpChartDemo compact={compact} />;
    case "composition-chart":
      return <CompositionChartDemo view={(values.view as "bar" | "area") ?? "bar"} compact={compact} />;
    case "uptime-bar":
      return <UptimeBarDemo showCounts={Boolean(values.showCounts)} compact={compact} />;
    case "candlestick-chart":
      return <CandlestickChartDemo trend={(values.trend as "red-up" | "green-up") ?? "red-up"} compact={compact} />;
    case "order-book":
      return <OrderBookDemo trend={(values.trend as "red-up" | "green-up") ?? "red-up"} compact={compact} />;
    case "depth-heatmap":
      return <DepthHeatmapDemo compact={compact} />;
    case "volume-profile":
      return <VolumeProfileDemo valueArea={Number(values.valueArea ?? 0.7)} compact={compact} />;
    case "target-fan-chart":
      return <TargetFanChartDemo trend={(values.trend as "red-up" | "green-up") ?? "red-up"} compact={compact} />;
    default:
      return null;
  }
}
