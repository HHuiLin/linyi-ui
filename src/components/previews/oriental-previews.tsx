"use client";

import dynamic from "next/dynamic";
import { PreviewFallback } from "./preview-fallback";
import type { SongKilnPreset } from "@/registry/oriental/ru-kiln-surface/component";
import type { ApertureShape } from "@/registry/oriental/lattice-aperture/component";
import type { SteleFinish } from "@/registry/oriental/inlay-stele/component";
import type { SealCarving, SealPigment } from "@/registry/oriental/cinnabar-seal/component";
import type { RubbingMethod } from "@/registry/oriental/rubbing-reveal/component";
import type { SlipWoodTone } from "@/registry/oriental/bamboo-slips-ledger/component";
import type { NacreTone } from "@/registry/oriental/nacre-mirror-stage/component";
import type { TeaBrewState } from "@/registry/oriental/tea-whisk-ripple/component";
import type { FolioPaperTone } from "@/registry/oriental/butterfly-folio/component";
import type { SongHeroMood } from "@/registry/oriental/song-mist-hero/component";
import type { JadeVariety } from "@/registry/oriental/jade-translucency-pad/component";
import type { SilkFabric } from "@/registry/oriental/silk-brocade-card/component";
import type { LacquerCraft } from "@/registry/oriental/carved-lacquer-card/component";
import type { CabinetTone } from "@/registry/oriental/duobaoge-bento/component";
import type { DynastyKey } from "@/registry/oriental/dynasty-palette-studio/component";
import type { InkButtonSize } from "@/registry/oriental/ink-button/component";
import type { SealVariant } from "@/registry/oriental/seal-badge/component";
import type { InkPaperBrush, InkPaperInk } from "@/registry/oriental/ink-paper/component";

// 每个演示独立拆分为按需代码块：详情页只下载当前组件，目录页只下载进入视口的卡片
const RuKilnSurfaceDemo = dynamic(
  () => import("@/registry/oriental/ru-kiln-surface/demo").then((m) => ({ default: m.RuKilnSurfaceDemo })),
  { loading: PreviewFallback }
);
const LatticeApertureDemo = dynamic(
  () => import("@/registry/oriental/lattice-aperture/demo").then((m) => ({ default: m.LatticeApertureDemo })),
  { loading: PreviewFallback }
);
const InlaySteleDemo = dynamic(
  () => import("@/registry/oriental/inlay-stele/demo").then((m) => ({ default: m.InlaySteleDemo })),
  { loading: PreviewFallback }
);
const CinnabarSealDemo = dynamic(
  () => import("@/registry/oriental/cinnabar-seal/demo").then((m) => ({ default: m.CinnabarSealDemo })),
  { loading: PreviewFallback }
);
const RubbingRevealDemo = dynamic(
  () => import("@/registry/oriental/rubbing-reveal/demo").then((m) => ({ default: m.RubbingRevealDemo })),
  { loading: PreviewFallback }
);
const BambooSlipsLedgerDemo = dynamic(
  () => import("@/registry/oriental/bamboo-slips-ledger/demo").then((m) => ({ default: m.BambooSlipsLedgerDemo })),
  { loading: PreviewFallback }
);
const NacreMirrorStageDemo = dynamic(
  () => import("@/registry/oriental/nacre-mirror-stage/demo").then((m) => ({ default: m.NacreMirrorStageDemo })),
  { loading: PreviewFallback }
);
const CaissonCompassDemo = dynamic(
  () => import("@/registry/oriental/caisson-compass/demo").then((m) => ({ default: m.CaissonCompassDemo })),
  { loading: PreviewFallback }
);
const TeaWhiskRippleDemo = dynamic(
  () => import("@/registry/oriental/tea-whisk-ripple/demo").then((m) => ({ default: m.TeaWhiskRippleDemo })),
  { loading: PreviewFallback }
);
const ButterflyFolioDemo = dynamic(
  () => import("@/registry/oriental/butterfly-folio/demo").then((m) => ({ default: m.ButterflyFolioDemo })),
  { loading: PreviewFallback }
);
const SongMistHeroDemo = dynamic(
  () => import("@/registry/oriental/song-mist-hero/demo").then((m) => ({ default: m.SongMistHeroDemo })),
  { loading: PreviewFallback }
);
const JadeTranslucencyPadDemo = dynamic(
  () => import("@/registry/oriental/jade-translucency-pad/demo").then((m) => ({ default: m.JadeTranslucencyPadDemo })),
  { loading: PreviewFallback }
);
const SilkBrocadeCardDemo = dynamic(
  () => import("@/registry/oriental/silk-brocade-card/demo").then((m) => ({ default: m.SilkBrocadeCardDemo })),
  { loading: PreviewFallback }
);
const CarvedLacquerCardDemo = dynamic(
  () => import("@/registry/oriental/carved-lacquer-card/demo").then((m) => ({ default: m.CarvedLacquerCardDemo })),
  { loading: PreviewFallback }
);
const DuobaogeBentoDemo = dynamic(
  () => import("@/registry/oriental/duobaoge-bento/demo").then((m) => ({ default: m.DuobaogeBentoDemo })),
  { loading: PreviewFallback }
);
const DynastyPaletteStudioDemo = dynamic(
  () => import("@/registry/oriental/dynasty-palette-studio/demo").then((m) => ({ default: m.DynastyPaletteStudioDemo })),
  { loading: PreviewFallback }
);
const InkTonesDemo = dynamic(
  () => import("@/registry/oriental/ink-tones/demo").then((m) => ({ default: m.InkTonesDemo })),
  { loading: PreviewFallback }
);
const InkButtonDemo = dynamic(
  () => import("@/registry/oriental/ink-button/demo").then((m) => ({ default: m.InkButtonDemo })),
  { loading: PreviewFallback }
);
const BrushRevealDemo = dynamic(
  () => import("@/registry/oriental/brush-reveal/demo").then((m) => ({ default: m.BrushRevealDemo })),
  { loading: PreviewFallback }
);
const SealBadgeDemo = dynamic(
  () => import("@/registry/oriental/seal-badge/demo").then((m) => ({ default: m.SealBadgeDemo })),
  { loading: PreviewFallback }
);
const InkRingDemo = dynamic(
  () => import("@/registry/oriental/ink-ring/demo").then((m) => ({ default: m.InkRingDemo })),
  { loading: PreviewFallback }
);
const InkPaperDemo = dynamic(
  () => import("@/registry/oriental/ink-paper/demo").then((m) => ({ default: m.InkPaperDemo })),
  { loading: PreviewFallback }
);

const ScrollRollerDemo = dynamic(
  () => import("@/registry/oriental/scroll-roller/demo").then((m) => ({ default: m.ScrollRollerDemo })),
  { loading: PreviewFallback }
);

const XuanDividerDemo = dynamic(
  () => import("@/registry/oriental/xuan-divider/demo").then((m) => ({ default: m.XuanDividerDemo })),
  { loading: PreviewFallback }
);

const VerticalColophonDemo = dynamic(
  () => import("@/registry/oriental/vertical-colophon/demo").then((m) => ({ default: m.VerticalColophonDemo })),
  { loading: PreviewFallback }
);

const GongbiFrameDemo = dynamic(
  () => import("@/registry/oriental/gongbi-frame/demo").then((m) => ({ default: m.GongbiFrameDemo })),
  { loading: PreviewFallback }
);

export function OrientalPreview({
  slug,
  values = {},
  compact = false,
  onValuesChange,
}: {
  slug: string;
  values?: Record<string, number | string | boolean>;
  compact?: boolean;
  onValuesChange?: (patch: Record<string, number | string | boolean>) => void;
}) {
  switch (slug) {
    case "ru-kiln-surface":
      return (
        <RuKilnSurfaceDemo
          kiln={(values.kiln as SongKilnPreset) ?? "ru"}
          sheen={Number(values.sheen ?? 0.7)}
          mineral={Number(values.mineral ?? 0.18)}
          compact={compact}
          onKilnChange={(next) => onValuesChange?.({ kiln: next })}
        />
      );
    case "lattice-aperture":
      return (
        <LatticeApertureDemo
          aperture={(values.aperture as ApertureShape) ?? "moon"}
          depth={Number(values.depth ?? 14)}
          compact={compact}
          onApertureChange={(next) => onValuesChange?.({ aperture: next })}
        />
      );
    case "inlay-stele":
      return (
        <InlaySteleDemo
          finish={(values.finish as SteleFinish) ?? "bronze"}
          luster={Number(values.luster ?? 0.75)}
          compact={compact}
          onFinishChange={(next) => onValuesChange?.({ finish: next })}
        />
      );
    case "cinnabar-seal":
      return (
        <CinnabarSealDemo
          carving={(values.carving as SealCarving) ?? "yin"}
          pigment={(values.pigment as SealPigment) ?? "cinnabar"}
          compact={compact}
        />
      );
    case "rubbing-reveal":
      return (
        <RubbingRevealDemo
          method={(values.method as RubbingMethod) ?? "wujin"}
          brushSize={Number(values.brushSize ?? 38)}
          compact={compact}
          onMethodChange={(next) => onValuesChange?.({ method: next })}
        />
      );
    case "bamboo-slips-ledger":
      return (
        <BambooSlipsLedgerDemo
          woodTone={(values.woodTone as SlipWoodTone) ?? "bamboo"}
          compact={compact}
        />
      );
    case "nacre-mirror-stage":
      return (
        <NacreMirrorStageDemo
          iridescence={(values.iridescence as NacreTone) ?? "celadon"}
          intensity={Number(values.intensity ?? 0.8)}
          compact={compact}
        />
      );
    case "caisson-compass":
      return <CaissonCompassDemo elevated={values.elevated !== false} compact={compact} />;
    case "tea-whisk-ripple":
      return (
        <TeaWhiskRippleDemo
          brew={(values.brew as TeaBrewState) ?? "foam"}
          viscosity={Number(values.viscosity ?? 0.7)}
          compact={compact}
          onBrewChange={(next) => onValuesChange?.({ brew: next })}
        />
      );
    case "butterfly-folio":
      return (
        <ButterflyFolioDemo
          paperTone={(values.paperTone as FolioPaperTone) ?? "xuan"}
          compact={compact}
        />
      );
    case "song-mist-hero":
      return (
        <SongMistHeroDemo
          mood={(values.mood as SongHeroMood) ?? "morning"}
          mistDensity={Number(values.mistDensity ?? 0.75)}
          compact={compact}
          onMoodChange={(next) => onValuesChange?.({ mood: next })}
        />
      );
    case "jade-translucency-pad":
      return (
        <JadeTranslucencyPadDemo
          jade={(values.jade as JadeVariety) ?? "mutton"}
          translucency={Number(values.translucency ?? 0.8)}
          compact={compact}
          onJadeChange={(next) => onValuesChange?.({ jade: next })}
        />
      );
    case "silk-brocade-card":
      return (
        <SilkBrocadeCardDemo
          fabric={(values.fabric as SilkFabric) ?? "raw"}
          anisotropy={Number(values.anisotropy ?? 0.8)}
          compact={compact}
          onFabricChange={(next) => onValuesChange?.({ fabric: next })}
        />
      );
    case "carved-lacquer-card":
      return (
        <CarvedLacquerCardDemo
          lacquer={(values.lacquer as LacquerCraft) ?? "cinnabar"}
          polish={Number(values.polish ?? 0.85)}
          compact={compact}
          onLacquerChange={(next) => onValuesChange?.({ lacquer: next })}
        />
      );
    case "duobaoge-bento":
      return (
        <DuobaogeBentoDemo
          cabinetTone={(values.cabinetTone as CabinetTone) ?? "xuan"}
          compact={compact}
        />
      );
    case "dynasty-palette-studio":
      return (
        <DynastyPaletteStudioDemo
          dynasty={(values.dynasty as DynastyKey) ?? "song"}
          compact={compact}
          onDynastyChange={(next) => onValuesChange?.({ dynasty: next })}
        />
      );
    case "ink-tones":
      return <InkTonesDemo specimen={values.specimen !== false} compact={compact} />;
    case "ink-button":
      return (
        <InkButtonDemo
          deposition={values.deposition !== false}
          size={(values.size as InkButtonSize) ?? "md"}
          compact={compact}
        />
      );
    case "brush-reveal":
      return <BrushRevealDemo duration={Number(values.duration ?? 1.2)} compact={compact} />;
    case "seal-badge":
      return <SealBadgeDemo variant={(values.variant as SealVariant) ?? "bai"} compact={compact} />;
    case "ink-ring":
      return <InkRingDemo size={Number(values.size ?? 44)} compact={compact} />;
    case "ink-paper":
      return (
        <InkPaperDemo
          brush={(values.brush as InkPaperBrush) ?? "wet"}
          ink={(values.ink as InkPaperInk) ?? "dark"}
          quantize={values.quantize === true}
          compact={compact}
        />
      );
    case "scroll-roller":
      return <ScrollRollerDemo duration={Number(values.duration ?? 1.2)} openOnView={values.openOnView !== false} compact={compact} />;
    case "xuan-divider":
      return <XuanDividerDemo line={(values.line as "brush" | "solid" | "dashed") ?? "brush"} sealType={(values.sealType as "zhu" | "bai") ?? "zhu"} compact={compact} />;
    case "vertical-colophon":
      return <VerticalColophonDemo direction={(values.direction as "auto" | "vertical" | "horizontal") ?? "auto"} compact={compact} />;
    case "gongbi-frame":
      return <GongbiFrameDemo format={(values.format as "album" | "hanging" | "horizontal") ?? "album"} compact={compact} />;
    default:
      return null;
  }
}
