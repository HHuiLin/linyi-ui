"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  AudioLines,
  ChevronDown,
  Layers,
  LineChart,
  Sparkles,
  Stamp,
  Bot,
  LayoutGrid,
} from "lucide-react";
import { CATALOG_ITEMS, CHART_COLLECTION, SECTION_META, SOUND_COLLECTION } from "@/data/catalog";
import { TEMPLATES } from "@/data/templates";
import { PRICES, yuan } from "@/data/pricing";
import { EASE_OUT, SPRING_SNAPPY } from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { preloadRoutePreviews } from "@/components/previews/preload-preview";
import { Reveal } from "@/components/ui/reveal";
import { HeroGithubPill } from "@/components/home/hero-github-pill";
import { SUPPORTED_AGENTS } from "@/components/home/agent-brand-icons";
import { LiveBentoWall } from "@/components/home/live-bento-wall";
import { HomeBlocksShowcase } from "@/components/home/home-blocks-showcase";
import { HomeTemplatesStrip } from "@/components/home/home-templates-strip";
import { AgentBento } from "@/components/home/agent-bento";
import { StyleCompare } from "@/components/style-compare";
import { SiteFooter } from "@/components/site-footer";

const HERO_CATEGORIES = [
  { href: "/components/ui", label: SECTION_META.ui.label, icon: Layers },
  { href: "/components/agents", label: SECTION_META.agents.label, icon: Bot },
  { href: "/blocks", label: "区块与整页", icon: LayoutGrid },
  { href: "/components/oriental", label: SECTION_META.oriental.label, icon: Stamp },
  { href: "/components/motion", label: SECTION_META.motion.label, icon: Sparkles },
  { href: CHART_COLLECTION.href, label: CHART_COLLECTION.label, icon: LineChart },
  { href: SOUND_COLLECTION.href, label: SOUND_COLLECTION.label, icon: AudioLines },
] as const;

const FAQS = [
  {
    q: "如何安装单个组件？",
    a: "可直接执行 npx shadcn@latest add https://linyiui.cn/r/bookshelf.json，源码写入项目目录。也可以在 components.json 注册 @linyi-ui 后使用 @linyi-ui/bookshelf，或在组件详情页复制源码。",
  },
  {
    q: "写进项目之后可以改吗？",
    a: "可以。安装命令会把组件源码复制到本地仓库，之后按项目需要修改。",
  },
  {
    q: "默认按钮和液态玻璃怎么配合？",
    a: "默认按钮是 1px 细描边。薄液态玻璃和边框流光只放在每页一两处主操作上。曲面透镜用 WebGL 1 着色器。",
  },
  {
    q: "支持哪些编码代理？",
    a: "提供 /llms.txt、/llms-full.txt、/AGENTS.md 和 MCP 服务，可接到 Claude Code、Codex、Gemini CLI、Cursor、VS Code 与 shadcn CLI。",
  },
];

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const proCount = CATALOG_ITEMS.filter((i) => i.tier === "pro").length;
  const freeCount = CATALOG_ITEMS.length - proCount;
  const proTiers = [
    { name: "开源免费", price: "¥0", detail: `${freeCount} 个组件，浅色与深色，MCP` },
    {
      name: "区块与整页",
      price: `${yuan(PRICES.blocksYearly)} / 年`,
      detail: `买断 ${yuan(PRICES.blocksLifetime)}`,
    },
    {
      name: "全量含模板",
      price: yuan(PRICES.bundle),
      detail: `${TEMPLATES.length} 套整站模板，一次买断`,
    },
  ];

  return (
    <>
      <main className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-20 flex flex-col gap-[var(--site-section-gap)]">
        <div className="flex flex-col gap-8 sm:gap-10">
        {/* 1. ASYMMETRIC EDITORIAL HERO — 首帧 HTML 直接可见，不包裹 opacity: 0 门禁 */}
        <section className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:items-end lg:gap-10">
          {/* Left column: Single GitHub pill + H1 + Navigable Multi-item Category pills */}
          <div>
            <HeroGithubPill />

            <h1 className="mt-4 max-w-2xl text-balance text-[2.1rem] sm:text-[3rem] font-medium tracking-[-0.032em] leading-[1.12]">
              面向现代与东方界面的
              <span className="font-serif-ed font-normal mx-1.5" style={{ color: "var(--accent)" }}>
                React
              </span>
              <span className="whitespace-nowrap">组件库</span>
            </h1>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {HERO_CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                return (
                  <Link
                    key={cat.href}
                    href={cat.href}
                    onMouseEnter={() => preloadRoutePreviews(cat.href)}
                    onFocus={() => preloadRoutePreviews(cat.href)}
                    onClick={() => playSound("tap", { volume: 0.45 })}
                    className="tactile inline-flex items-center gap-1.5 h-control-sm px-3 rounded-full text-xs active:scale-[0.97] transition-[transform,background-color,border-color,color] duration-150"
                    style={{ color: "var(--fg-secondary)" }}
                  >
                    <Icon className="w-3.5 h-3.5 opacity-75" />
                    <span>{cat.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Right column: Pitch + CTAs + Single-row AI Agent Ecosystem */}
          <div className="lg:pb-0.5">
            <p className="text-sm leading-6" style={{ color: "var(--fg-secondary)" }}>
              免费组件可以直接安装。Pro 提供动效区块、完整单页和整站模板。
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Link
                href="/components"
                onMouseEnter={() => preloadRoutePreviews("/components")}
                onFocus={() => preloadRoutePreviews("/components")}
                className="lg-btn lg-accent btn-beam h-control-md px-4 text-xs"
              >
                <span>浏览组件</span>
              </Link>
              <Link
                href="/blocks"
                onMouseEnter={() => preloadRoutePreviews("/blocks")}
                onFocus={() => preloadRoutePreviews("/blocks")}
                className="ui-btn ui-btn-default h-control-md px-4 text-xs"
              >
                <span>查看区块</span>
              </Link>
            </div>

            <ul className="mt-4 flex flex-wrap lg:flex-nowrap items-center gap-x-3 gap-y-1 text-xs">
              {SUPPORTED_AGENTS.map(({ id, label, Icon }) => (
                <li
                  key={id}
                  className="inline-flex items-center gap-1 whitespace-nowrap"
                  style={{ color: "var(--fg-secondary)" }}
                >
                  <Icon className="w-3.5 h-3.5 flex-shrink-0 text-[var(--fg-primary)] opacity-85" />
                  <span className="font-medium text-[12px] tracking-[-0.01em]">{label}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 2. DENSE LIVE INTERACTIVE BENTO WALL — 紧邻首屏直接呈现，不做 opacity: 0 遮挡 */}
        <LiveBentoWall />
        </div>

        <HomeBlocksShowcase />

        <HomeTemplatesStrip />

        <AgentBento />

        <StyleCompare />

        <section id="landing-pro" className="lacquer-panel rounded-[20px] p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-2xl font-medium tracking-tight sm:text-[1.75rem]">Linyi Pro</h2>
            <div className="flex flex-wrap gap-2">
              <Link href="/pricing" className="lg-btn lg-accent btn-beam h-control-md px-4 text-xs">
                <span>定价</span>
              </Link>
              <Link href="/pro" className="ui-btn ui-btn-default h-control-md px-4 text-xs">
                <span>查看 Pro</span>
              </Link>
            </div>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {proTiers.map((tier) => (
              <div
                key={tier.name}
                className="rounded-[14px] p-4"
                style={{ background: "var(--bg-canvas)", border: "1px solid var(--line-subtle)" }}
              >
                <div className="text-sm font-medium">{tier.name}</div>
                <div className="mt-2 font-mono-num text-lg">{tier.price}</div>
                <p className="mt-1 text-xs" style={{ color: "var(--fg-secondary)" }}>
                  {tier.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section
            id="landing-faq"
            className="grid grid-cols-1 md:grid-cols-[18rem_minmax(0,1fr)] gap-8 md:gap-10 items-start"
          >
            <div className="md:sticky md:top-24">
              <Reveal y={5} duration={0.24} immediate>
                <h2 className="text-2xl sm:text-[1.75rem] font-medium tracking-tight">
                  常见问题
                </h2>
              </Reveal>
            </div>

            <div className="space-y-1.5">
              {FAQS.map((item, idx) => {
                const open = openFaq === idx;
                const isFirst = idx === 0;
                const isLast = idx === FAQS.length - 1;
                const radiusClass =
                  isFirst && isLast
                    ? "rounded-[20px]"
                    : isFirst
                    ? "rounded-t-[20px] rounded-b-[6px]"
                    : isLast
                    ? "rounded-t-[6px] rounded-b-[20px]"
                    : "rounded-[6px]";

                return (
                  <div
                    key={item.q}
                    className={`lacquer-panel overflow-hidden hover:border-[var(--line-strong)] ${radiusClass}`}
                    style={open ? { borderColor: "var(--line-strong)" } : undefined}
                  >
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => {
                        playSound("tap", { volume: 0.45 });
                        setOpenFaq(open ? null : idx);
                      }}
                      className="group w-full min-h-[length:var(--site-faq-row)] px-5 py-3.5 flex items-center justify-between gap-3 text-left text-[13px] font-medium cursor-pointer"
                    >
                      <span>{item.q}</span>
                      <motion.span
                        animate={{ rotate: open ? 180 : 0 }}
                        transition={SPRING_SNAPPY}
                        className="tactile w-6 h-6 rounded-full inline-flex items-center justify-center flex-shrink-0"
                        style={open ? { color: "var(--accent)" } : { color: "var(--fg-muted)" }}
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </motion.span>
                    </button>
                    <motion.div
                      initial={false}
                      animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
                      transition={EASE_OUT}
                      className="overflow-hidden"
                    >
                      <div
                        className="px-5 pb-4 text-xs leading-relaxed"
                        style={{ color: "var(--fg-secondary)" }}
                      >
                        {item.a}
                      </div>
                    </motion.div>
                  </div>
                );
              })}
            </div>
        </section>
      </main>

      <SiteFooter showKeycaps />
    </>
  );
}
