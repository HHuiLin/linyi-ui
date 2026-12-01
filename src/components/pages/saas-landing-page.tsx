"use client";

import * as React from "react";
import { Boxes, Cloud, Compass, Feather, Hexagon, Layers, Mountain, Orbit } from "lucide-react";
import { ComparisonTableBlock, type ComparisonGroup, type ComparisonPlan } from "@/registry/blocks/comparison-table-block/component";
import { CtaAmbientBanner } from "@/registry/blocks/cta-ambient-banner/component";
import { DualPricing, type PricingTierData } from "@/registry/blocks/dual-pricing/component";
import { FeatureScrollStory, type StoryFeature } from "@/registry/blocks/feature-scroll-story/component";
import { HeroShowcaseScroll } from "@/registry/blocks/hero-showcase-scroll/component";
import { LogoMarqueeWall, type MarqueeLogo, type TrustMetric } from "@/registry/blocks/logo-marquee-wall/component";
import { SiteFooterMatrix, type FooterColumn } from "@/registry/blocks/site-footer-matrix/component";

const LOGOS: MarqueeLogo[] = [
  { id: "yunqi", name: "云栖数据", icon: <Cloud /> },
  { id: "qingshan", name: "青山工作室", icon: <Mountain /> },
  { id: "liuguang", name: "流光设计", icon: <Feather /> },
  { id: "hengxing", name: "恒星智能", icon: <Orbit /> },
  { id: "moyu", name: "墨隅出版", icon: <Layers /> },
  { id: "zhinan", name: "指南出行", icon: <Compass /> },
  { id: "liubian", name: "六边形实验室", icon: <Hexagon /> },
  { id: "jimu", name: "积木云", icon: <Boxes /> },
];

const METRICS: TrustMetric[] = [
  { id: "teams", value: "3,218", label: "在用团队" },
  { id: "uptime", value: "99.98%", label: "近一年可用性" },
  { id: "deploys", value: "1.2 亿", label: "累计发布次数" },
  { id: "rollback", value: "42s", label: "回到上一版", note: "中位耗时" },
];

const PLANS: ComparisonPlan[] = [
  { id: "free", name: "个人", price: "¥0", action: { label: "开始使用" } },
  { id: "team", name: "团队", price: "¥79", period: "/ 人·月", highlight: true, action: { label: "查看方案" } },
  { id: "org", name: "组织", price: "按席位", action: { label: "查看方案" } },
];

const GROUPS: ComparisonGroup[] = [
  {
    id: "ship",
    label: "发布",
    rows: [
      { id: "projects", label: "项目数量", values: { free: "3", team: "不限", org: "不限" } },
      { id: "history", label: "版本历史", values: { free: "7 天", team: "1 年", org: "不限" } },
      { id: "rollback", label: "回到上一版", values: { free: true, team: true, org: true } },
    ],
  },
  {
    id: "access",
    label: "权限与记录",
    rows: [
      { id: "roles", label: "自定义角色", values: { free: false, team: true, org: true } },
      { id: "audit", label: "审计日志", values: { free: false, team: "90 天", org: "不限" } },
      { id: "sso", label: "单点登录", values: { free: false, team: false, org: true } },
    ],
  },
];

const TIERS: [PricingTierData, PricingTierData] = [
  {
    id: "free",
    label: "个人",
    name: "个人",
    description: "一个人维护的小项目。",
    price: { personal: "¥0", team: "¥0" },
    unit: { personal: "永久", team: "永久" },
    features: ["3 个项目", "7 天版本历史", "回到上一版"],
    cta: "开始使用",
  },
  {
    id: "pro",
    label: "团队",
    name: "团队",
    description: "需要权限和审计的团队。",
    price: { personal: "¥79", team: "¥59" },
    unit: { personal: "/ 人·月", team: "/ 人·月" },
    features: ["不限项目", "自定义角色", "90 天审计日志"],
    cta: "查看方案",
  },
];

const COLUMNS: FooterColumn[] = [
  {
    id: "product",
    title: "产品",
    links: [
      { label: "特性", href: "#page-features" },
      { label: "方案对比", href: "#page-compare" },
      { label: "定价", href: "#page-pricing" },
    ],
  },
  {
    id: "docs",
    title: "文档",
    links: [
      { label: "安装", href: "#page-features" },
      { label: "权限", href: "#page-features" },
      { label: "审计", href: "#page-compare" },
    ],
  },
  {
    id: "team",
    title: "团队",
    links: [
      { label: "成员", href: "#page-compare" },
      { label: "席位", href: "#page-pricing" },
      { label: "账单", href: "#page-pricing" },
    ],
  },
  {
    id: "legal",
    title: "合规",
    links: [
      { label: "隐私", href: "#page-footer" },
      { label: "服务状态", href: "#page-footer" },
    ],
  },
];

function Panel({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex aspect-[4/3] min-w-0 flex-col gap-3 p-4">
      <span className="text-[11px] text-fg-muted">{label}</span>
      {children}
    </div>
  );
}

function BranchPanel() {
  const [current, setCurrent] = React.useState("main");
  const branches = ["main", "release", "feat/nav"];
  return (
    <Panel label="分支">
      <div role="radiogroup" aria-label="当前分支" className="flex flex-wrap gap-1">
        {branches.map((name) => (
          <button
            key={name}
            type="button"
            role="radio"
            aria-checked={current === name}
            onClick={() => setCurrent(name)}
            className={`h-8 rounded-pill border px-3 font-mono-num text-xs ${current === name ? "border-accent bg-accent-soft text-fg" : "border-line text-fg-secondary"}`}
          >
            {name}
          </button>
        ))}
      </div>
      <p className="rounded-well border border-line bg-well px-3 py-2 text-xs text-fg">当前查看 {current}</p>
    </Panel>
  );
}

function RollbackPanel() {
  const [done, setDone] = React.useState(false);
  return (
    <Panel label="版本">
      <p className="text-sm text-fg">{done ? "已回到 v12" : "当前是 v13"}</p>
      <button type="button" className="ui-btn ui-btn-default h-8 w-fit px-3 text-xs" onClick={() => setDone(true)}>
        回到上一版
      </button>
    </Panel>
  );
}

function RolePanel() {
  const [on, setOn] = React.useState(false);
  return (
    <Panel label="权限">
      <label className="flex items-center justify-between gap-3 rounded-well border border-line bg-well px-3 py-2 text-xs text-fg">
        成员可发布
        <input type="checkbox" checked={on} onChange={() => setOn((v) => !v)} />
      </label>
    </Panel>
  );
}

function AuditPanel() {
  return (
    <Panel label="最近记录">
      {["林 发布了 main", "周 调整了角色", "陈 下载了账单"].map((row) => (
        <p key={row} className="rounded-well border border-line bg-well px-3 py-2 text-xs text-fg">
          {row}
        </p>
      ))}
    </Panel>
  );
}

const FEATURES: StoryFeature[] = [
  {
    id: "branch",
    title: "按分支查看",
    description: "每个分支保留自己的构建和预览地址。",
    visual: <BranchPanel />,
  },
  {
    id: "rollback",
    title: "回到上一版",
    description: "出问题时直接回到上一个已发布版本。",
    visual: <RollbackPanel />,
  },
  {
    id: "roles",
    title: "谁可以发布",
    description: "发布权限按角色打开或关掉。",
    visual: <RolePanel />,
  },
  {
    id: "audit",
    title: "留下记录",
    description: "发布、改角色和下载账单都会留下记录。",
    visual: <AuditPanel />,
  },
];

function StageScreen() {
  return (
    <div className="grid min-w-0 gap-3 bg-canvas p-3 sm:grid-cols-[9rem_minmax(0,1fr)]">
      <div className="hidden space-y-1 rounded-well border border-line bg-surface p-2 text-xs sm:block">
        {["概览", "发布", "权限", "审计"].map((item, index) => (
          <div key={item} className={`rounded-[8px] px-2.5 py-1.5 ${index === 1 ? "bg-well font-medium text-fg" : "text-fg-secondary"}`}>
            {item}
          </div>
        ))}
      </div>
      <div className="min-w-0 space-y-2">
        {[
          ["本周发布", "128"],
          ["失败后回滚", "3"],
          ["待审成员", "2"],
        ].map(([label, value]) => (
          <div key={label} className="flex items-center justify-between rounded-well border border-line bg-surface px-3 py-2">
            <span className="text-xs text-fg-muted">{label}</span>
            <span className="font-mono-num text-sm font-semibold text-fg">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SaasLandingPage() {
  const [notice, setNotice] = React.useState("");

  const jump = (id: string, label: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    setNotice(`已定位：${label}`);
  };

  return (
    <div className="min-w-0 overflow-x-clip bg-canvas text-fg">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 text-xs">
        <span className="font-semibold">青简</span>
        <nav aria-label="页内" className="flex flex-wrap items-center gap-3 text-fg-secondary">
          <button type="button" className="hover:text-fg" onClick={() => jump("page-features", "特性")}>
            特性
          </button>
          <button type="button" className="hover:text-fg" onClick={() => jump("page-compare", "方案")}>
            方案
          </button>
          <button type="button" className="hover:text-fg" onClick={() => jump("page-pricing", "定价")}>
            定价
          </button>
        </nav>
        <p role="status" className={notice ? "font-mono-num text-[11px] text-fg-secondary" : "sr-only"}>
          {notice}
        </p>
      </div>

      <HeroShowcaseScroll
        badge="青简"
        title="发布记录和权限放在同一页"
        description="构建、预览和回滚记在一块面板里。谁可以发布、谁改过角色，都能在同一处查看。"
        primaryAction={{ label: "开始使用", onClick: () => jump("page-pricing", "定价") }}
        secondaryAction={{ label: "查看特性", onClick: () => jump("page-features", "特性") }}
        stageUrl="qingjian.example/deploys"
        stageLabel="青简发布面板"
      >
        <StageScreen />
      </HeroShowcaseScroll>

      <LogoMarqueeWall logos={LOGOS} metrics={METRICS} />

      <div id="page-features">
        <FeatureScrollStory
          title="发布时能看清的四件事"
          features={FEATURES}
          stickyTop="4.5rem"
        />
      </div>

      <div id="page-compare">
        <ComparisonTableBlock
          title="方案对比"
          plans={PLANS}
          groups={GROUPS}
          stickyTop="4.5rem"
        />
      </div>

      <div id="page-pricing" className="mx-auto max-w-6xl px-4 py-8">
        <DualPricing
          className="max-w-none"
          tiers={TIERS}
          cycleLabels={{ personal: "月付", team: "年付" }}
          onSelectPlan={(_plan, cycle) => setNotice(cycle === "team" ? "已选择年付" : "已选择月付")}
        />
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-8">
        <CtaAmbientBanner
          title="先看方案，再决定席位"
          description="个人版可以一直用。团队版按人计费，年付单价更低。"
          primaryAction={{ label: "查看定价", onClick: () => jump("page-pricing", "定价") }}
          secondaryAction={{ label: "对比方案", onClick: () => jump("page-compare", "方案") }}
        />
      </div>

      <div id="page-footer">
        <SiteFooterMatrix
          brand={{ name: "青简", description: "发布、权限和审计。" }}
          columns={COLUMNS}
          onLinkClick={(_link, event) => {
            const id = _link.href.replace("#", "");
            if (!id.startsWith("page-")) return;
            event.preventDefault();
            jump(id, _link.label);
          }}
          onSubscribe={async () => {
            await new Promise((resolve) => setTimeout(resolve, 400));
          }}
          status={{ state: "operational", label: "服务正常" }}
          copyright="© 2026 青简"
        />
      </div>
    </div>
  );
}
