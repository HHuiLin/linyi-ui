"use client";

import { bindDemo } from "./bind-demo";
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
const RuKilnSurfaceDemo = bindDemo(() => import("@/registry/oriental/ru-kiln-surface/demo").then((m) => ({ default: m.RuKilnSurfaceDemo })));
const LatticeApertureDemo = bindDemo(() => import("@/registry/oriental/lattice-aperture/demo").then((m) => ({ default: m.LatticeApertureDemo })));
const InlaySteleDemo = bindDemo(() => import("@/registry/oriental/inlay-stele/demo").then((m) => ({ default: m.InlaySteleDemo })));
const CinnabarSealDemo = bindDemo(() => import("@/registry/oriental/cinnabar-seal/demo").then((m) => ({ default: m.CinnabarSealDemo })));
const RubbingRevealDemo = bindDemo(() => import("@/registry/oriental/rubbing-reveal/demo").then((m) => ({ default: m.RubbingRevealDemo })));
const BambooSlipsLedgerDemo = bindDemo(() => import("@/registry/oriental/bamboo-slips-ledger/demo").then((m) => ({ default: m.BambooSlipsLedgerDemo })));
const NacreMirrorStageDemo = bindDemo(() => import("@/registry/oriental/nacre-mirror-stage/demo").then((m) => ({ default: m.NacreMirrorStageDemo })));
const CaissonCompassDemo = bindDemo(() => import("@/registry/oriental/caisson-compass/demo").then((m) => ({ default: m.CaissonCompassDemo })));
const TeaWhiskRippleDemo = bindDemo(() => import("@/registry/oriental/tea-whisk-ripple/demo").then((m) => ({ default: m.TeaWhiskRippleDemo })));
const ButterflyFolioDemo = bindDemo(() => import("@/registry/oriental/butterfly-folio/demo").then((m) => ({ default: m.ButterflyFolioDemo })));
const SongMistHeroDemo = bindDemo(() => import("@/registry/oriental/song-mist-hero/demo").then((m) => ({ default: m.SongMistHeroDemo })));
const JadeTranslucencyPadDemo = bindDemo(() => import("@/registry/oriental/jade-translucency-pad/demo").then((m) => ({ default: m.JadeTranslucencyPadDemo })));
const SilkBrocadeCardDemo = bindDemo(() => import("@/registry/oriental/silk-brocade-card/demo").then((m) => ({ default: m.SilkBrocadeCardDemo })));
const CarvedLacquerCardDemo = bindDemo(() => import("@/registry/oriental/carved-lacquer-card/demo").then((m) => ({ default: m.CarvedLacquerCardDemo })));
const DuobaogeBentoDemo = bindDemo(() => import("@/registry/oriental/duobaoge-bento/demo").then((m) => ({ default: m.DuobaogeBentoDemo })));
const DynastyPaletteStudioDemo = bindDemo(() => import("@/registry/oriental/dynasty-palette-studio/demo").then((m) => ({ default: m.DynastyPaletteStudioDemo })));
const InkTonesDemo = bindDemo(() => import("@/registry/oriental/ink-tones/demo").then((m) => ({ default: m.InkTonesDemo })));
const InkButtonDemo = bindDemo(() => import("@/registry/oriental/ink-button/demo").then((m) => ({ default: m.InkButtonDemo })));
const BrushRevealDemo = bindDemo(() => import("@/registry/oriental/brush-reveal/demo").then((m) => ({ default: m.BrushRevealDemo })));
const SealBadgeDemo = bindDemo(() => import("@/registry/oriental/seal-badge/demo").then((m) => ({ default: m.SealBadgeDemo })));
const InkRingDemo = bindDemo(() => import("@/registry/oriental/ink-ring/demo").then((m) => ({ default: m.InkRingDemo })));
const InkPaperDemo = bindDemo(() => import("@/registry/oriental/ink-paper/demo").then((m) => ({ default: m.InkPaperDemo })));

const ScrollRollerDemo = bindDemo(() => import("@/registry/oriental/scroll-roller/demo").then((m) => ({ default: m.ScrollRollerDemo })));

const XuanDividerDemo = bindDemo(() => import("@/registry/oriental/xuan-divider/demo").then((m) => ({ default: m.XuanDividerDemo })));

const VerticalColophonDemo = bindDemo(() => import("@/registry/oriental/vertical-colophon/demo").then((m) => ({ default: m.VerticalColophonDemo })));

const GongbiFrameDemo = bindDemo(() => import("@/registry/oriental/gongbi-frame/demo").then((m) => ({ default: m.GongbiFrameDemo })));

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
          onKilnChange={(next: SongKilnPreset) => onValuesChange?.({ kiln: next })}
        />
      );
    case "lattice-aperture":
      return (
        <LatticeApertureDemo
          aperture={(values.aperture as ApertureShape) ?? "moon"}
          depth={Number(values.depth ?? 14)}
          compact={compact}
          onApertureChange={(next: ApertureShape) => onValuesChange?.({ aperture: next })}
        />
      );
    case "inlay-stele":
      return (
        <InlaySteleDemo
          finish={(values.finish as SteleFinish) ?? "bronze"}
          luster={Number(values.luster ?? 0.75)}
          compact={compact}
          onFinishChange={(next: SteleFinish) => onValuesChange?.({ finish: next })}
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
          onMethodChange={(next: RubbingMethod) => onValuesChange?.({ method: next })}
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
          onBrewChange={(next: TeaBrewState) => onValuesChange?.({ brew: next })}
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
          onMoodChange={(next: SongHeroMood) => onValuesChange?.({ mood: next })}
        />
      );
    case "jade-translucency-pad":
      return (
        <JadeTranslucencyPadDemo
          jade={(values.jade as JadeVariety) ?? "mutton"}
          translucency={Number(values.translucency ?? 0.8)}
          compact={compact}
          onJadeChange={(next: JadeVariety) => onValuesChange?.({ jade: next })}
        />
      );
    case "silk-brocade-card":
      return (
        <SilkBrocadeCardDemo
          fabric={(values.fabric as SilkFabric) ?? "raw"}
          anisotropy={Number(values.anisotropy ?? 0.8)}
          compact={compact}
          onFabricChange={(next: SilkFabric) => onValuesChange?.({ fabric: next })}
        />
      );
    case "carved-lacquer-card":
      return (
        <CarvedLacquerCardDemo
          lacquer={(values.lacquer as LacquerCraft) ?? "cinnabar"}
          polish={Number(values.polish ?? 0.85)}
          compact={compact}
          onLacquerChange={(next: LacquerCraft) => onValuesChange?.({ lacquer: next })}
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
          onDynastyChange={(next: DynastyKey) => onValuesChange?.({ dynasty: next })}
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
