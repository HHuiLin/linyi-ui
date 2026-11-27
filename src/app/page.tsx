"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  AudioLines,
  Check,
  ChevronDown,
  Layers,
  LineChart,
  Sparkles,
  Stamp,
  Bot,
  LayoutGrid,
} from "lucide-react";
import { CATALOG_ITEMS, SECTION_META, getItemsBySection } from "@/data/catalog";
import { TEMPLATES } from "@/data/templates";
import { SPRING_SNAPPY, SPRING_SMOOTH } from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { preloadRoutePreviews } from "@/components/previews/preload-preview";
import { Reveal } from "@/components/ui/reveal";
import { HeroGithubPill } from "@/components/home/hero-github-pill";
import { SUPPORTED_AGENTS, type SupportedAgentId } from "@/components/home/agent-brand-icons";
import { LiveBentoWall } from "@/components/home/live-bento-wall";
import { AgentBento } from "@/components/home/agent-bento";
import { StyleCompare } from "@/components/style-compare";
import { SiteFooter } from "@/components/site-footer";

const HERO_CATEGORIES = [
  { href: "/components/ui", label: SECTION_META.ui.label, icon: Layers },
  { href: "/components/agents", label: SECTION_META.agents.label, icon: Bot },
  { href: "/components/blocks", label: SECTION_META.blocks.label, icon: LayoutGrid },
  { href: "/components/oriental", label: SECTION_META.oriental.label, icon: Stamp },
  { href: "/components/motion", label: SECTION_META.motion.label, icon: Sparkles },
  { href: "/charts", label: "图表", icon: LineChart },
  { href: "/sounds", label: "音效", icon: AudioLines },
] as const;

const FAQS = [
  {
    q: "Linyi UI 可以用于商业项目吗？",
    a: "Free 组件遵循 MIT 许可，可用于个人和商业项目；Pro 一次买断后包含个人商业项目与团队内部使用授权，无需按年续费。",
  },
  {
    q: "如何安装单个组件？",
    a: "可直接执行免配置直链命令（如 npx shadcn@latest add https://linyiui.cn/r/bookshelf.json）将源码写入项目目录；也可在 components.json 注册 @linyi-ui 命名空间后使用 @linyi-ui/bookshelf，或在组件详情页复制源码。",
  },
  {
    q: "默认按钮与液态玻璃材质如何配合使用？",
    a: "默认按钮保持平面 1px 细描边与克制微按压反馈，无重投影；薄液态玻璃与 1px 边框流光仅用于页面 1–2 处核心主操作，旗舰折射透镜基于 WebGL 1 着色器实现。",
  },
  {
    q: "不买 Pro 可以试用 Pro 组件吗？",
    a: "可以。所有 Pro 组件的交互预览、参数调节、演播态和接口文档均开放体验，源码标签页在输入有效激活码后解锁。",
  },
  {
    q: "支持哪些 AI 编码代理？",
    a: "提供标准 /llms.txt、/llms-full.txt 完整接口契约、/AGENTS.md、/r/registry.json 与原生 MCP 服务（search_components、get_component、get_design_rules、list_presets），适配 Claude Code、OpenAI Codex、Google Gemini CLI、Cursor、VS Code 与 shadcn CLI；其他模型也可直接读取 /llms.txt 索引。",
  },
];

export default function HomePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [selectedAgent, setSelectedAgent] = useState<SupportedAgentId>("claude");

  const orientalCount = getItemsBySection("oriental").length;
  const agentCount = getItemsBySection("agents").length;
  const proCount = CATALOG_ITEMS.filter((i) => i.tier === "pro").length;

  const proHighlights = [
    `全部 ${proCount} 个 Pro 高工艺组件与区块源码`,
    `${orientalCount} 个东方雅集历代材质与器物组件`,
    `${agentCount} 个 AI 代理交互组件与工作流`,
    `${TEMPLATES.length} 套完整 Next.js 交互整站模板`,
  ];

  const handleSelectAgent = (id: SupportedAgentId) => {
    playSound("tap", { volume: 0.55 });
    setSelectedAgent(id);
    document.getElementById("landing-agents")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <>
      <main className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-10 sm:pt-16 pb-20 space-y-20 sm:space-y-24">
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
                    className="tactile inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-xs active:scale-[0.97] transition-[transform,background-color,border-color,color] duration-150"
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
              基于 Base UI、Tailwind CSS v4 与 Motion 构建，覆盖基础原语、东方雅集器物材质、动效组件、业务区块与 AI 代理套件，支持源码安装与原生 MCP 代理接入。
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Link
                href="/components"
                onMouseEnter={() => preloadRoutePreviews("/components")}
                onFocus={() => preloadRoutePreviews("/components")}
                className="lg-btn lg-accent btn-beam h-9 px-4 text-xs"
              >
                <span>浏览组件</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                href="/pro"
                className="ui-btn ui-btn-default h-9 px-4 text-xs"
              >
                <span>探索 Linyi Pro</span>
              </Link>
            </div>

            <div className="mt-4 flex flex-wrap lg:flex-nowrap items-center gap-x-1 gap-y-0.5 text-xs">
              <span className="pr-1 whitespace-nowrap flex-shrink-0" style={{ color: "var(--fg-muted)" }}>
                适配
              </span>
              {SUPPORTED_AGENTS.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectAgent(id)}
                  className="inline-flex min-h-8 items-center gap-1 rounded-pill px-1.5 whitespace-nowrap flex-shrink-0 cursor-pointer transition-colors duration-150 hover:text-[var(--fg-primary)] active:scale-[0.97] outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  style={{ color: "var(--fg-secondary)" }}
                >
                  <Icon className="w-3.5 h-3.5 flex-shrink-0 text-[var(--fg-primary)] opacity-85" />
                  <span className="font-medium text-[12px] tracking-[-0.01em]">{label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 2. DENSE LIVE INTERACTIVE BENTO WALL — 紧邻首屏直接呈现，不做 opacity: 0 遮挡 */}
        <LiveBentoWall />

        {/* 3. BUILT FOR AGENTS ASYMMETRIC BENTO */}
        <Reveal>
          <AgentBento
            selectedAgent={selectedAgent}
            onSelectAgent={setSelectedAgent}
          />
        </Reveal>

        {/* 4. INTERACTIVE STYLE CRAFT COMPARISON */}
        <Reveal>
          <div className="space-y-5">
            <h2 className="text-2xl sm:text-[1.75rem] font-medium tracking-tight leading-tight max-w-2xl">
              <span>克制可见。</span>
              <span style={{ color: "var(--fg-secondary)" }}>
                逐项开启规范，对比视觉噪声与发丝层级差异。
              </span>
            </h2>
            <StyleCompare />
          </div>
        </Reveal>

        {/* 5. COMPACT LINYI PRO PROMOTIONAL BAND */}
        <Reveal>
          <section id="landing-pro" className="lacquer-panel rounded-[20px] p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
              <div className="max-w-xl space-y-2">
                <h2 className="text-2xl sm:text-[1.75rem] font-medium tracking-tight leading-tight">
                  <span>深入使用 Linyi Pro。</span>
                  <span style={{ color: "var(--fg-secondary)" }}>
                    高工艺材质、AI 代理套件、东方雅集与整站模板，一次买断。
                  </span>
                </h2>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-2.5 flex-shrink-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href="/pro"
                    className="lg-btn lg-accent btn-beam h-10 px-5 text-xs"
                  >
                    <span>探索 Linyi Pro</span>
                  </Link>
                  <Link
                    href="/pricing"
                    className="ui-btn ui-btn-default h-10 px-4 text-xs"
                  >
                    <span>定价与席位</span>
                  </Link>
                </div>
                <div className="font-mono-num text-xs" style={{ color: "var(--fg-secondary)" }}>
                  <span className="font-medium text-[var(--fg-primary)]">¥399 起</span>
                  <span className="mx-1.5 opacity-40">·</span>
                  <span>全量合集 ¥699 一次买断，永久更新</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {proHighlights.map((text) => (
                <div
                  key={text}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs"
                  style={{
                    background: "var(--bg-canvas)",
                    border: "1px solid var(--line-subtle)",
                    color: "var(--fg-primary)",
                  }}
                >
                  <Check className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "var(--status-success)" }} />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </section>
        </Reveal>

        {/* 6. STICKY TWO-COLUMN GROUPED FAQ */}
        <Reveal>
          <section
            id="landing-faq"
            className="grid grid-cols-1 md:grid-cols-[18rem_minmax(0,1fr)] gap-8 md:gap-10 items-start"
          >
            <div className="md:sticky md:top-24">
              <h2 className="text-2xl sm:text-[1.75rem] font-medium tracking-tight leading-tight">
                <span>常见问题。</span>
                <span style={{ color: "var(--fg-secondary)" }}>
                  开始使用前常确认的几点说明。
                </span>
              </h2>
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
                      className="group w-full min-h-[52px] px-5 py-3.5 flex items-center justify-between gap-3 text-left text-[13px] font-medium cursor-pointer"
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
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={SPRING_SMOOTH}
                          className="overflow-hidden"
                        >
                          <div
                            className="px-5 pb-4 text-xs leading-relaxed"
                            style={{ color: "var(--fg-secondary)" }}
                          >
                            {item.a}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </section>
        </Reveal>
      </main>

      <SiteFooter showKeycaps />
    </>
  );
}
