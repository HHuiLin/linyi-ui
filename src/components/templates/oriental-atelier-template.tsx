"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { BambooSlipsLedger } from "@/registry/oriental/bamboo-slips-ledger/component";
import { CarvedLacquerCard } from "@/registry/oriental/carved-lacquer-card/component";
import { CinnabarSeal } from "@/registry/oriental/cinnabar-seal/component";
import { DuobaogeBento } from "@/registry/oriental/duobaoge-bento/component";
import { DynastyPaletteStudio } from "@/registry/oriental/dynasty-palette-studio/component";
import { JadeTranslucencyPad } from "@/registry/oriental/jade-translucency-pad/component";
import { LatticeAperture } from "@/registry/oriental/lattice-aperture/component";
import { RuKilnSurface } from "@/registry/oriental/ru-kiln-surface/component";
import { SongMistHero } from "@/registry/oriental/song-mist-hero/component";
import { scrollSection } from "./template-utils";

export function OrientalAtelierTemplate({ embedded }: { embedded?: boolean }) {
  const [reserved, setReserved] = useState(false);
  const [stampedTime, setStampedTime] = useState<string | null>(null);
  const [activeChapter, setActiveChapter] = useState<string>("kiln");

  const jumpChapter = (id: string, key: string) => {
    setActiveChapter(key);
    if (!embedded) {
      scrollSection(id);
    }
  };

  return (
    <div className={cn("space-y-8 p-4 sm:p-6 bg-canvas text-fg", embedded && "space-y-6")}>
      {/* Minimal Oriental Editorial Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-line text-xs">
        <div className="flex items-center gap-2">
          <span
            className="h-5 w-5 rounded-[5px] flex items-center justify-center font-serif text-[10px] font-semibold text-white"
            style={{ background: "var(--accent)" }}
          >
            素
          </span>
          <span className="font-serif font-semibold tracking-wide">素器造物 · SUQI ATELIER</span>
        </div>

        <div className="flex items-center gap-4 text-fg-secondary">
          {[
            { id: "tpl-oriental-kiln", key: "kiln", label: "名窑" },
            { id: "tpl-oriental-cabinet", key: "cabinet", label: "展柜" },
            { id: "tpl-oriental-archive", key: "archive", label: "考工" },
            { id: "tpl-oriental-palette", key: "palette", label: "色谱" },
          ].map((nav) => (
            <button
              key={nav.key}
              type="button"
              onClick={() => jumpChapter(nav.id, nav.key)}
              className={cn(
                "cursor-pointer transition-colors hover:text-fg",
                activeChapter === nav.key && "text-fg font-medium"
              )}
            >
              {nav.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setReserved((r) => !r)}
          className={cn("ui-btn h-7 px-3 text-[11px]", reserved ? "ui-btn-accent" : "ui-btn-solid")}
        >
          {reserved && <Check className="w-3 h-3" aria-hidden="true" />}
          <span>{reserved ? "已登记品鉴" : "预约品鉴"}</span>
        </button>
      </div>

      {/* 1. Song Ink-Mist Brand Hero */}
      <SongMistHero
        className="max-w-none"
        headline="器以载道，素宣见微"
        caption="甄选宋代名窑釉色、苏作借景窗棂与推光大漆，为当代东方器物品牌建立沉静克制的线上展陈。"
        primaryLabel="观览器物"
        secondaryLabel="历代色谱"
        onPrimaryAction={() => jumpChapter("tpl-oriental-kiln", "kiln")}
        onSecondaryAction={() => jumpChapter("tpl-oriental-palette", "palette")}
      />

      {/* 2. Kiln Glaze & Garden Aperture Dual Showcase */}
      <section id="tpl-oriental-kiln" className="scroll-mt-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-base font-medium tracking-wide">名窑釉面与园林借景</h3>
          <span className="font-mono-num text-[11px] text-fg-muted">01 · GLAZE & APERTURE</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          <RuKilnSurface className="max-w-none" />
          <LatticeAperture
            className="max-w-none"
            title="沧浪借景 · 器室窗棂"
            subtitle="SUZHOU PAVILION"
          />
        </div>
      </section>

      {!embedded && (
        <>
          {/* 3. Curio Cabinet Bento & Materiality Trio */}
          <section id="tpl-oriental-cabinet" className="scroll-mt-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-base font-medium tracking-wide">清宫多宝格展柜与漆玉工艺</h3>
              <span className="font-mono-num text-[11px] text-fg-muted">02 · CURIO CABINET</span>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
              <div className="xl:col-span-7">
                <DuobaogeBento className="max-w-none" />
              </div>
              <div className="xl:col-span-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-4">
                <CarvedLacquerCard
                  className="max-w-none"
                  title="百道大漆 · 典藏茶匣"
                  edition="SUQI EDITION · NO.08"
                />
                <JadeTranslucencyPad className="max-w-none" />
              </div>
            </div>
          </section>

          {/* 4. Craft Provenance Slips & Collector Seal */}
          <section id="tpl-oriental-archive" className="scroll-mt-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-base font-medium tracking-wide">造物简册与藏品落印</h3>
              <span className="font-mono-num text-[11px] text-fg-muted">03 · PROVENANCE & SEAL</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
              <div className="lg:col-span-8 flex items-center">
                <BambooSlipsLedger className="max-w-none" />
              </div>
              <div className="lg:col-span-4 rounded-[16px] border border-line bg-surface p-5 flex flex-col items-center justify-between gap-3">
                <div className="w-full flex items-center justify-between text-[11px] font-mono-num text-fg-muted">
                  <span>藏品鉴证</span>
                  <span>NO.2026-04</span>
                </div>
                <CinnabarSeal
                  text="素器雅藏"
                  onStamp={(ts) => setStampedTime(ts)}
                />
                <div className="text-[11px] text-center text-fg-secondary">
                  {stampedTime
                    ? `鉴证印记已签发（${stampedTime}）`
                    : "点击朱砂印章签发本件器物典藏凭据"}
                </div>
              </div>
            </div>
          </section>

          {/* 5. Five-Dynasty Material Palette Studio */}
          <section id="tpl-oriental-palette" className="scroll-mt-4 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-base font-medium tracking-wide">五朝代器物色谱与设计变量</h3>
              <span className="font-mono-num text-[11px] text-fg-muted">04 · DYNASTY TOKENS</span>
            </div>

            <DynastyPaletteStudio className="max-w-none" />
          </section>

          {/* Minimal Colophon Footer */}
          <footer className="pt-5 border-t border-line flex flex-wrap items-center justify-between gap-2 text-[11px] text-fg-muted">
            <span className="font-serif">素器造物 · 东方器物品牌官网模板（可单购，或包含在 Pro 全量里）</span>
            <span className="font-mono-num">SUQI ATELIER · 2026</span>
          </footer>
        </>
      )}
    </div>
  );
}
