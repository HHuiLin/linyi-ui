"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, ArrowUpRight, Check, ChevronDown, RefreshCw } from "lucide-react";
import {
  CATALOG_ITEMS,
  SECTION_META,
  getHomeFeaturedBySection,
  getItemsBySection,
  type CatalogSection,
} from "@/data/catalog";
import { SPRING_SNAPPY, SPRING_SMOOTH, EASE_OUT } from "@/lib/motion";
import { SpringTabs } from "@/components/ui/spring-tabs";
import { ProBadge } from "@/components/ui/pro-badge";
import { CopyButton } from "@/components/ui/copy-button";
import { CatalogPreview } from "@/components/previews/catalog-preview";
import { StyleCompare } from "@/components/style-compare";
import { SiteFooter } from "@/components/site-footer";
import { Reveal } from "@/components/ui/reveal";
import { CountUp } from "@/components/ui/count-up";

type PM = "bun" | "npm" | "pnpm" | "yarn";

const PM_OPTIONS = [
  { id: "bun" as PM, label: "bun" },
  { id: "npm" as PM, label: "npm" },
  { id: "pnpm" as PM, label: "pnpm" },
  { id: "yarn" as PM, label: "yarn" },
] as const;

const CLI_DEMOS = ["button", "dialog", "dropdown-menu", "liquid-glass-lens"];

const COMPARISON_ROWS = [
  { feature: "基础与动效组件源码", free: true, pro: true },
  { feature: "全站组件在线交互与参数调节", free: true, pro: true },
  { feature: "CLI 一键安装与基础 AI Prompt", free: true, pro: true },
  { feature: "MIT 个人与商业项目使用", free: true, pro: true },
  { feature: "WebGL 折射透镜与高工艺材质源码", free: false, pro: true },
  { feature: "全部 AI 代理与复合整页区块源码", free: false, pro: true },
  { feature: "完整设计规范与 Cursor Skill 配置", free: false, pro: true },
  { feature: "后续新增组件永久免费更新", free: false, pro: true },
];

const FAQS = [
  {
    q: "Linyi UI 可以用于商业项目吗？",
    a: "Free 组件遵循 MIT 许可，可用于个人和商业项目；Pro 一次买断后同样包含商业项目与团队内部使用授权。",
  },
  {
    q: "如何安装单个组件？",
    a: "使用页面顶部提供的 shadcn CLI 命令即可直接将组件源码复制到你的项目目录，也可以在组件详情页直接复制 React 或 HTML 代码。",
  },
  {
    q: "液态玻璃按钮在 Safari 和 Firefox 上能正常显示吗？",
    a: "可以。常规按钮采用 5 层光学 CSS 结构，零外部依赖且全浏览器一致；需要真实背景弯曲折射与色散的透镜组件基于 WebGL 实现，同样跨浏览器一致。",
  },
  {
    q: "不买 Pro 可以试用 Pro 组件吗？",
    a: "可以。所有 Pro 组件的交互预览、参数面板、演播态和基础说明均开放体验，仅源码标签页需要输入激活码解锁。",
  },
  {
    q: "项目需要什么技术栈？",
    a: "默认基于 React、TypeScript 与 Tailwind CSS v4 构建，同时提供单文件 HTML 片段与结构化 AI Prompt。",
  },
];

export default function HomePage() {
  const [pm, setPm] = useState<PM>("bun");
  const [cliIdx, setCliIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<CatalogSection>("ui");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const uiCount = getItemsBySection("ui").length;
  const motionCount = getItemsBySection("motion").length;
  const orientalCount = getItemsBySection("oriental").length;
  const agentCount = getItemsBySection("agents").length;
  const blockCount = getItemsBySection("blocks").length;

  const slug = CLI_DEMOS[cliIdx % CLI_DEMOS.length];
  const cliCommand =
    pm === "bun"
      ? `bunx --bun shadcn@latest add @linyi-ui/${slug}`
      : pm === "pnpm"
      ? `pnpm dlx shadcn@latest add @linyi-ui/${slug}`
      : pm === "yarn"
      ? `yarn dlx shadcn@latest add @linyi-ui/${slug}`
      : `npx shadcn@latest add @linyi-ui/${slug}`;

  const featuredItems = getHomeFeaturedBySection(activeTab);
  const activeSectionMeta = SECTION_META[activeTab];
  const activeSectionCount =
    activeTab === "ui"
      ? uiCount
      : activeTab === "motion"
      ? motionCount
      : activeTab === "oriental"
      ? orientalCount
      : activeTab === "agents"
      ? agentCount
      : blockCount;

  return (
    <>
    <main className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-12 pb-20 space-y-20">
      {/* 1. CENTERED HERO */}
      <section className="max-w-2xl mx-auto text-center space-y-6">
        <Reveal className="inline-flex flex-wrap items-center justify-center gap-2" y={8}>
          {[
            { href: "/components/ui", label: `${uiCount} 基础`, dot: true },
            { href: "/components/motion", label: `${motionCount} 组件` },
            { href: "/components/oriental", label: `${orientalCount} 东方雅集`, accent: true },
            { href: "/components/agents", label: `${agentCount} AI 代理` },
            { href: "/components/blocks", label: `${blockCount} 区块` },
          ].map((chip) => (
            <Link
              key={chip.href}
              href={chip.href}
              className={`tactile ${chip.accent ? "tactile-accent" : ""} px-3.5 min-h-[32px] rounded-full text-xs font-mono-num inline-flex items-center gap-1.5`}
              style={chip.accent ? undefined : { color: "var(--fg-secondary)" }}
            >
              {chip.dot && (
                <span className="relative flex w-1.5 h-1.5" aria-hidden="true">
                  <span
                    className="absolute inset-0 rounded-full animate-ping opacity-60"
                    style={{ background: "var(--accent)", animationDuration: "2.4s" }}
                  />
                  <span className="relative w-1.5 h-1.5 rounded-full" style={{ background: "var(--accent)" }} />
                </span>
              )}
              <span>{chip.label}</span>
            </Link>
          ))}
        </Reveal>

        <Reveal delay={0.06}>
        <h1 className="text-4xl sm:text-[52px] font-semibold tracking-[-0.035em] leading-[1.12]">
          光学液态玻璃与
          <span className="font-serif-ed font-normal mx-1.5" style={{ color: "var(--accent)" }}>
            Motion
          </span>
          React 组件库
        </h1>
        </Reveal>

        <Reveal delay={0.12} className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <Link href="/components/motion" className="lg-btn lg-accent btn-beam px-6 min-h-[42px] text-xs">
            <span>浏览全部组件</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link href="/pro" className="ui-btn ui-btn-default px-6 min-h-[42px] text-xs">
            <span>探索 Linyi Pro</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </Reveal>

        {/* CLI Install Widget with SpringTabs */}
        <Reveal delay={0.18} className="max-w-xl mx-auto pt-2 text-left">
          <div className="specimen-panel p-2">
            <div className="flex items-center justify-between px-1 pb-2 gap-2">
              <SpringTabs
                layoutId="home-cli-pm"
                ariaLabel="包管理器"
                size="sm"
                options={PM_OPTIONS}
                value={pm}
                onChange={setPm}
              />

              <button
                type="button"
                onClick={() => setCliIdx((i) => i + 1)}
                className="tactile-ghost font-mono-num text-[11px] px-2.5 min-h-[30px] rounded-full cursor-pointer inline-flex items-center gap-1.5 hover:text-[var(--fg-primary)]"
                style={{ color: "var(--fg-secondary)" }}
              >
                <motion.span
                  aria-hidden="true"
                  className="inline-flex"
                  animate={{ rotate: cliIdx * 180 }}
                  transition={SPRING_SNAPPY}
                >
                  <RefreshCw className="w-3 h-3" />
                </motion.span>
                切换示例
              </button>
            </div>

            <div className="inset-well px-3.5 py-2 flex items-center justify-between gap-3">
              <code className="font-mono-num text-xs relative flex items-center min-w-0 flex-1 overflow-hidden">
                <span className="flex-shrink-0 whitespace-pre" style={{ color: "var(--fg-muted)" }}>$ </span>
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={cliCommand}
                    className="block min-w-0 truncate"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={EASE_OUT}
                  >
                    {cliCommand}
                  </motion.span>
                </AnimatePresence>
              </code>
              <CopyButton text={cliCommand} label="复制" toastMessage="已复制安装命令" />
            </div>
          </div>
        </Reveal>
      </section>

      {/* 2. 4-COLUMN METRICS BAR */}
      <Reveal>
      <section className="lacquer-panel grid grid-cols-2 lg:grid-cols-4 rounded-[18px] overflow-hidden">
        {[
          { value: CATALOG_ITEMS.length, label: "可交互组件与区块" },
          { value: uiCount, label: "Base UI 基础原语" },
          { value: motionCount, label: "光学与动效组件" },
          { value: "MIT", label: "基础库开源商用" },
        ].map((stat, idx) => (
          <div
            key={stat.label}
            className={`group p-5 sm:p-6 flex flex-col gap-1 border-[var(--line-subtle)] transition-colors duration-300 hover:bg-black/[0.018] dark:hover:bg-white/[0.02] ${
              idx % 2 === 0 ? "border-r" : "lg:border-r"
            } ${idx < 2 ? "border-b lg:border-b-0" : ""} ${idx === 3 ? "lg:border-r-0" : ""}`}
          >
            <span className="font-mono-num text-2xl font-semibold tracking-tight inline-flex items-baseline gap-1.5">
              {typeof stat.value === "number" ? <CountUp value={stat.value} /> : stat.value}
              <span
                className="w-1 h-1 rounded-full opacity-0 -translate-y-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0"
                style={{ background: "var(--accent)" }}
                aria-hidden="true"
              />
            </span>
            <span className="text-xs" style={{ color: "var(--fg-secondary)" }}>
              {stat.label}
            </span>
          </div>
        ))}
      </section>
      </Reveal>

      {/* 3. EXPLORE SHOWCASE GRID (4x2 Live Grid with SpringTabs) */}
      <Reveal>
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <h2 className="text-2xl font-semibold tracking-tight">组件预览</h2>

          <SpringTabs
            layoutId="home-explore-tabs"
            ariaLabel="组件分类"
            options={[
              { id: "ui" as CatalogSection, label: "基础", count: uiCount },
              { id: "motion" as CatalogSection, label: "组件", count: motionCount },
              { id: "oriental" as CatalogSection, label: "东方雅集", count: orientalCount },
              { id: "agents" as CatalogSection, label: "AI 代理", count: agentCount },
              { id: "blocks" as CatalogSection, label: "区块", count: blockCount },
            ]}
            value={activeTab}
            onChange={setActiveTab}
          />
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={EASE_OUT}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 auto-rows-[254px]"
          >
            {featuredItems.map((item) => (
              <article key={`${item.section}-${item.slug}`} className="specimen-panel lift flex flex-col">
                <div className="inset-well flex-1 flex items-center justify-center p-3 overflow-hidden">
                  <CatalogPreview section={item.section} slug={item.slug} compact />
                </div>

                {/* Full-width generous clickable footer link */}
                <Link
                  href={`/components/${item.section}/${item.slug}`}
                  className="tactile-ghost mt-1.5 px-2.5 min-h-[40px] rounded-[10px] flex items-center justify-between gap-2 group"
                >
                  <span className="text-xs font-medium flex items-center gap-1.5 truncate">
                    <span className="truncate">{item.name}</span>
                    {item.tier === "pro" && <ProBadge />}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-45 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all flex-shrink-0" />
                </Link>
              </article>
            ))}
          </motion.div>
        </AnimatePresence>

        <div className="flex justify-center pt-2">
          <Link href={activeSectionMeta.href} className="ui-btn ui-btn-default px-5 min-h-[40px] text-xs">
            <span>
              查看全部 {activeSectionCount} 个{activeSectionMeta.label}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>
      </Reveal>

      {/* 4. INTERACTIVE STYLE COMPARISON */}
      <Reveal>
        <StyleCompare />
      </Reveal>

      {/* 5. FREE VS PRO COMPARISON TABLE */}
      <Reveal>
      <section className="space-y-5">
        <h2 className="text-2xl font-semibold tracking-tight">Free 与 Pro 对比</h2>

        <div className="lacquer-panel rounded-[20px] overflow-hidden">
          <div
            className="grid grid-cols-12 px-5 py-3.5 text-xs font-medium"
            style={{ borderBottom: "1px solid var(--line-subtle)", color: "var(--fg-secondary)" }}
          >
            <div className="col-span-6">能力</div>
            <div className="col-span-3 text-center">Linyi Free</div>
            <div className="col-span-3 text-center" style={{ color: "var(--accent)" }}>
              Linyi Pro 买断
            </div>
          </div>

          {COMPARISON_ROWS.map((row) => (
            <div
              key={row.feature}
              className="grid grid-cols-12 px-5 py-3.5 text-xs items-center transition-colors duration-200 hover:bg-black/[0.02] dark:hover:bg-white/[0.025]"
              style={{ borderBottom: "1px solid var(--line-subtle)" }}
            >
              <div className="col-span-6">{row.feature}</div>
              <div className="col-span-3 flex justify-center">
                {row.free ? (
                  <Check className="w-4 h-4 opacity-70" />
                ) : (
                  <span style={{ color: "var(--fg-muted)" }}>—</span>
                )}
              </div>
              <div className="col-span-3 flex justify-center">
                <span className="tactile tactile-accent w-6 h-6 rounded-full inline-flex items-center justify-center">
                  <Check className="w-3.5 h-3.5" strokeWidth={2.4} />
                </span>
              </div>
            </div>
          ))}

          <div className="grid grid-cols-12 px-5 py-4 items-center">
            <div className="col-span-6 font-mono-num text-xs" style={{ color: "var(--fg-muted)" }}>
              ¥0 / ¥399–¥699 买断
            </div>
            <div className="col-span-3 flex justify-center">
              <Link href="/components/motion" className="ui-btn ui-btn-default px-4 min-h-[34px] text-xs">
                <span>浏览</span>
              </Link>
            </div>
            <div className="col-span-3 flex justify-center">
              <Link href="/pricing" className="lg-btn lg-accent btn-beam px-4 min-h-[34px] text-xs">
                <span>获取 Pro</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
      </Reveal>

      {/* 6. FAQ ACCORDION (Smooth Spring Height) */}
      <Reveal>
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4">
          <h2 className="text-2xl font-semibold tracking-tight">常见问题</h2>
        </div>

        <div className="lg:col-span-8 space-y-2">
          {FAQS.map((item, idx) => {
            const open = openFaq === idx;
            return (
              <div
                key={item.q}
                className="lacquer-panel rounded-[14px] overflow-hidden hover:border-[var(--line-strong)]"
                style={open ? { borderColor: "var(--line-strong)" } : undefined}
              >
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpenFaq(open ? null : idx)}
                  className="group w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-3 text-left text-xs font-medium cursor-pointer transition-transform duration-100 active:scale-[0.995]"
                >
                  <span>{item.q}</span>
                  <motion.span
                    animate={{ rotate: open ? 180 : 0 }}
                    transition={SPRING_SNAPPY}
                    className="tactile w-6 h-6 rounded-full inline-flex items-center justify-center flex-shrink-0 group-hover:border-[var(--line-strong)]"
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
                        className="px-4 pb-4 text-xs leading-relaxed"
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

    <SiteFooter />
    </>
  );
}
