"use client";

import { useState } from "react";
import {
  LayoutDashboard,
  ListTodo,
  Settings,
  Lock,
  MessageSquare,
  Database,
  Sparkles,
  Check,
} from "lucide-react";
import type { TemplateItem } from "@/data/templates";
import { HeroSplit } from "@/registry/blocks/hero-split/component";
import { FeatureBento } from "@/registry/blocks/feature-bento/component";
import { TestimonialsWall } from "@/registry/blocks/testimonials-wall/component";
import { DualPricing } from "@/registry/blocks/dual-pricing/component";
import { ChangelogFeed } from "@/registry/blocks/changelog-feed/component";
import { BentoMetrics } from "@/registry/blocks/bento-metrics/component";
import { SettingsPanel } from "@/registry/blocks/settings-panel/component";
import { AuthCard } from "@/registry/blocks/auth-card/component";
import { ReasoningTree } from "@/registry/agents/reasoning-tree/component";
import { ModelSelector } from "@/registry/agents/model-selector/component";
import { ArtifactSplit } from "@/registry/agents/artifact-split/component";
import { RagPanel } from "@/registry/agents/rag-panel/component";
import { AgentKanban } from "@/registry/agents/agent-kanban/component";
import { PromptLibrary } from "@/registry/agents/prompt-library/component";
import { SongMistHero } from "@/registry/oriental/song-mist-hero/component";
import { RuKilnSurface } from "@/registry/oriental/ru-kiln-surface/component";
import { LatticeAperture } from "@/registry/oriental/lattice-aperture/component";
import { DuobaogeBento } from "@/registry/oriental/duobaoge-bento/component";
import { CarvedLacquerCard } from "@/registry/oriental/carved-lacquer-card/component";
import { JadeTranslucencyPad } from "@/registry/oriental/jade-translucency-pad/component";
import { BambooSlipsLedger } from "@/registry/oriental/bamboo-slips-ledger/component";
import { CinnabarSeal } from "@/registry/oriental/cinnabar-seal/component";
import { DynastyPaletteStudio } from "@/registry/oriental/dynasty-palette-studio/component";
import { cn } from "@/lib/cn";

function scrollSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function AiLandingTemplate({ embedded }: { embedded?: boolean }) {
  const [navHint, setNavHint] = useState<string | null>(null);

  const handleJump = (id: string, label: string) => {
    if (embedded) {
      setNavHint(`已定位：${label}`);
      window.setTimeout(() => setNavHint(null), 1600);
      return;
    }
    scrollSection(id);
  };

  return (
    <div className={cn("space-y-8 p-4 sm:p-6 bg-canvas text-fg", embedded && "space-y-6")}>
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line text-xs">
        <span className="font-semibold">Aether AI</span>
        <div className="flex items-center gap-4 text-fg-secondary">
          <button
            type="button"
            onClick={() => handleJump("tpl-ai-features", "特性")}
            className="cursor-pointer hover:text-fg transition-colors"
          >
            特性
          </button>
          <button
            type="button"
            onClick={() => handleJump("tpl-ai-pricing", "定价")}
            className="cursor-pointer hover:text-fg transition-colors"
          >
            定价
          </button>
          <button
            type="button"
            onClick={() => handleJump("tpl-ai-changelog", "更新日志")}
            className="cursor-pointer hover:text-fg transition-colors"
          >
            更新日志
          </button>
        </div>
        <div className="flex items-center gap-2">
          {navHint && <span className="font-mono-num text-[10px] text-accent">{navHint}</span>}
          <button
            type="button"
            onClick={() => handleJump("tpl-ai-pricing", "开始使用")}
            className="ui-btn ui-btn-solid h-7 px-3 text-[11px]"
          >
            <span>开始使用</span>
          </button>
        </div>
      </div>

      <HeroSplit
        className="max-w-none"
        onPrimaryAction={() => handleJump("tpl-ai-pricing", "定价方案")}
        onSecondaryAction={() => handleJump("tpl-ai-features", "特性网格")}
      />

      <div id="tpl-ai-features" className="scroll-mt-4">
        <FeatureBento className="max-w-none" />
      </div>

      {!embedded && (
        <>
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">用户反馈</h3>
            <TestimonialsWall className="max-w-none" />
          </div>
          <div id="tpl-ai-pricing" className="space-y-4 scroll-mt-4">
            <h3 className="text-lg font-semibold">定价方案</h3>
            <DualPricing className="max-w-none" />
          </div>
          <div id="tpl-ai-changelog" className="space-y-4 scroll-mt-4">
            <h3 className="text-lg font-semibold">版本日志</h3>
            <ChangelogFeed className="max-w-none" />
          </div>
        </>
      )}
    </div>
  );
}

function AgentStudioTemplate({ embedded }: { embedded?: boolean }) {
  const [panel, setPanel] = useState<"artifact" | "rag" | "prompts">("artifact");
  const [thread, setThread] = useState(0);
  const threads = ["重构定价矩阵 SKU", "补齐 Select 无障碍", "同步 /llms.txt 索引"];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[460px] bg-canvas text-fg">
      {/* Left Threads + Model Selector */}
      <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-line p-3.5 space-y-4 bg-surface-2">
        <div className="space-y-1">
          <div className="px-2 py-1 text-[11px] font-medium text-fg-muted">会话</div>
          {threads.map((t, idx) => (
            <button
              key={t}
              type="button"
              onClick={() => setThread(idx)}
              className={cn(
                "w-full px-2.5 py-2 rounded-[9px] text-left text-xs flex items-center gap-2 cursor-pointer transition-colors",
                thread === idx
                  ? "bg-surface border border-line font-medium text-fg"
                  : "text-fg-secondary hover:text-fg"
              )}
            >
              <MessageSquare className="h-3.5 w-3.5 flex-shrink-0 text-fg-muted" />
              <span className="truncate">{t}</span>
            </button>
          ))}
        </div>

        <ModelSelector className="max-w-none" />
      </aside>

      {/* Center Reasoning + Right Artifact/RAG */}
      <div className="lg:col-span-9 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-line">
          <span className="text-xs font-semibold">{threads[thread]}</span>
          <div className="inline-flex items-center gap-1">
            {(
              [
                { id: "artifact", label: "产物预览", icon: Sparkles },
                { id: "rag", label: "知识库", icon: Database },
                { id: "prompts", label: "模板库", icon: MessageSquare },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = panel === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPanel(tab.id)}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-pill border px-2.5 py-1 text-[11px] cursor-pointer transition-colors",
                    active
                      ? "border-accent-border bg-accent-soft text-accent font-medium"
                      : "border-line bg-surface text-fg-secondary"
                  )}
                >
                  <Icon className="h-3 w-3" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className={cn("grid grid-cols-1 gap-4", !embedded && "xl:grid-cols-12")}>
          <div className={cn(!embedded && "xl:col-span-5")}>
            <ReasoningTree className="max-w-none" />
          </div>
          <div className={cn(!embedded && "xl:col-span-7")}>
            {panel === "artifact" && <ArtifactSplit className="max-w-none" />}
            {panel === "rag" && <RagPanel className="max-w-none" />}
            {panel === "prompts" && <PromptLibrary className="max-w-none" />}
          </div>
        </div>
      </div>
    </div>
  );
}

function SaasConsoleTemplate({ embedded }: { embedded?: boolean }) {
  const [nav, setNav] = useState<"overview" | "tasks" | "settings" | "auth">("overview");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[460px] bg-canvas text-fg">
      <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-line p-3.5 space-y-1.5 bg-surface-2">
        <div className="px-2.5 py-2 text-xs font-semibold">Linyi Console</div>
        {(
          [
            { id: "overview", label: "指标概览", icon: LayoutDashboard },
            { id: "tasks", label: "代理看板", icon: ListTodo },
            { id: "settings", label: "工作区设置", icon: Settings },
            { id: "auth", label: "账号登录页", icon: Lock },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = nav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setNav(item.id)}
              className={cn(
                "w-full px-3 min-h-[36px] rounded-[10px] flex items-center gap-2 text-xs cursor-pointer transition-colors",
                active
                  ? "bg-surface border border-line font-medium text-fg"
                  : "text-fg-secondary hover:text-fg"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </aside>

      <div className="lg:col-span-9 p-4 sm:p-5 space-y-4">
        {nav === "overview" && <BentoMetrics className="max-w-none" />}
        {nav === "tasks" && <AgentKanban className="max-w-none" />}
        {nav === "settings" && <SettingsPanel className="max-w-none" />}
        {nav === "auth" && (
          <div className="flex justify-center py-4">
            <AuthCard />
          </div>
        )}

        {!embedded && nav === "overview" && (
          <div className="pt-2">
            <AgentKanban className="max-w-none" />
          </div>
        )}
      </div>
    </div>
  );
}

function OrientalAtelierTemplate({ embedded }: { embedded?: boolean }) {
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
            <span className="font-serif">素器造物 · 东方器物品牌官网模板（东方雅集套件 / Pro 全量含）</span>
            <span className="font-mono-num">SUQI ATELIER · 2026</span>
          </footer>
        </>
      )}
    </div>
  );
}

export function TemplateRenderer({
  slug,
  embedded = false,
}: {
  slug: TemplateItem["slug"];
  embedded?: boolean;
}) {
  if (slug === "ai-landing") return <AiLandingTemplate embedded={embedded} />;
  if (slug === "agent-studio") return <AgentStudioTemplate embedded={embedded} />;
  if (slug === "oriental-atelier") return <OrientalAtelierTemplate embedded={embedded} />;
  return <SaasConsoleTemplate embedded={embedded} />;
}
