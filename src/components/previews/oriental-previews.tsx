"use client";

import type { SongKilnPreset } from "@/registry/oriental/ru-kiln-surface/component";
import { RuKilnSurfaceDemo } from "@/registry/oriental/ru-kiln-surface/demo";
import type { ApertureShape } from "@/registry/oriental/lattice-aperture/component";
import { LatticeApertureDemo } from "@/registry/oriental/lattice-aperture/demo";
import type { SteleFinish } from "@/registry/oriental/inlay-stele/component";
import { InlaySteleDemo } from "@/registry/oriental/inlay-stele/demo";
import type { SealCarving, SealPigment } from "@/registry/oriental/cinnabar-seal/component";
import { CinnabarSealDemo } from "@/registry/oriental/cinnabar-seal/demo";
import type { RubbingMethod } from "@/registry/oriental/rubbing-reveal/component";
import { RubbingRevealDemo } from "@/registry/oriental/rubbing-reveal/demo";
import type { SlipWoodTone } from "@/registry/oriental/bamboo-slips-ledger/component";
import { BambooSlipsLedgerDemo } from "@/registry/oriental/bamboo-slips-ledger/demo";
import type { NacreTone } from "@/registry/oriental/nacre-mirror-stage/component";
import { NacreMirrorStageDemo } from "@/registry/oriental/nacre-mirror-stage/demo";
import { CaissonCompassDemo } from "@/registry/oriental/caisson-compass/demo";
import type { TeaBrewState } from "@/registry/oriental/tea-whisk-ripple/component";
import { TeaWhiskRippleDemo } from "@/registry/oriental/tea-whisk-ripple/demo";
import type { FolioPaperTone } from "@/registry/oriental/butterfly-folio/component";
import { ButterflyFolioDemo } from "@/registry/oriental/butterfly-folio/demo";
import type { SongHeroMood } from "@/registry/oriental/song-mist-hero/component";
import { SongMistHeroDemo } from "@/registry/oriental/song-mist-hero/demo";
import type { JadeVariety } from "@/registry/oriental/jade-translucency-pad/component";
import { JadeTranslucencyPadDemo } from "@/registry/oriental/jade-translucency-pad/demo";
import type { SilkFabric } from "@/registry/oriental/silk-brocade-card/component";
import { SilkBrocadeCardDemo } from "@/registry/oriental/silk-brocade-card/demo";
import type { LacquerCraft } from "@/registry/oriental/carved-lacquer-card/component";
import { CarvedLacquerCardDemo } from "@/registry/oriental/carved-lacquer-card/demo";
import type { CabinetTone } from "@/registry/oriental/duobaoge-bento/component";
import { DuobaogeBentoDemo } from "@/registry/oriental/duobaoge-bento/demo";
import type { DynastyKey } from "@/registry/oriental/dynasty-palette-studio/component";
import { DynastyPaletteStudioDemo } from "@/registry/oriental/dynasty-palette-studio/demo";
import { InkTonesDemo } from "@/registry/oriental/ink-tones/demo";
import type { InkButtonSize } from "@/registry/oriental/ink-button/component";
import { InkButtonDemo } from "@/registry/oriental/ink-button/demo";
import { BrushRevealDemo } from "@/registry/oriental/brush-reveal/demo";
import type { SealVariant } from "@/registry/oriental/seal-badge/component";
import { SealBadgeDemo } from "@/registry/oriental/seal-badge/demo";
import { InkRingDemo } from "@/registry/oriental/ink-ring/demo";
import type { InkPaperBrush, InkPaperInk } from "@/registry/oriental/ink-paper/component";
import { InkPaperDemo } from "@/registry/oriental/ink-paper/demo";

export function OrientalPreview({
  slug,
  values = {},
  compact = false,
}: {
  slug: string;
  values?: Record<string, number | string | boolean>;
  compact?: boolean;
}) {
  switch (slug) {
    case "ru-kiln-surface":
      return (
        <RuKilnSurfaceDemo
          kiln={(values.kiln as SongKilnPreset) ?? "ru"}
          sheen={Number(values.sheen ?? 0.7)}
          mineral={Number(values.mineral ?? 0.18)}
          compact={compact}
        />
      );
    case "lattice-aperture":
      return (
        <LatticeApertureDemo
          aperture={(values.aperture as ApertureShape) ?? "moon"}
          depth={Number(values.depth ?? 14)}
          compact={compact}
        />
      );
    case "inlay-stele":
      return (
        <InlaySteleDemo
          finish={(values.finish as SteleFinish) ?? "bronze"}
          luster={Number(values.luster ?? 0.75)}
          compact={compact}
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
        />
      );
    case "jade-translucency-pad":
      return (
        <JadeTranslucencyPadDemo
          jade={(values.jade as JadeVariety) ?? "mutton"}
          translucency={Number(values.translucency ?? 0.8)}
          compact={compact}
        />
      );
    case "silk-brocade-card":
      return (
        <SilkBrocadeCardDemo
          fabric={(values.fabric as SilkFabric) ?? "raw"}
          anisotropy={Number(values.anisotropy ?? 0.8)}
          compact={compact}
        />
      );
    case "carved-lacquer-card":
      return (
        <CarvedLacquerCardDemo
          lacquer={(values.lacquer as LacquerCraft) ?? "cinnabar"}
          polish={Number(values.polish ?? 0.85)}
          compact={compact}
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
    default:
      return null;
  }
}
