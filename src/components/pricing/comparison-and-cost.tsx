"use client";

import { Check, Minus } from "lucide-react";
import type { PricingSkuId } from "@/registry/blocks/pricing-matrix/component";

const COST_BENCHMARKS = [
  { item: "外包单页视觉与动效定制", cost: "¥8,000" },
  { item: "自建基础设计系统与交互原语", cost: "¥35,000" },
  { item: "订阅制组件库年费", cost: "¥2,400 / 年" },
  { item: "前端工程师一周组件研发工时", cost: "¥10,000" },
] as const;

export function CostReplacementCard() {
  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-semibold tracking-tight">成本参考</h2>

      <div className="specimen-panel p-2">
        <div className="rounded-well border border-line-well bg-surface-2 overflow-hidden">
          {COST_BENCHMARKS.map((row) => (
            <div
              key={row.item}
              className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4 border-b border-line text-xs"
            >
              <span className="text-fg">{row.item}</span>
              <span className="font-mono-num text-fg-secondary flex-shrink-0">{row.cost}</span>
            </div>
          ))}

          <div
            data-theme="obsidian"
            className="px-4 sm:px-5 py-4 flex items-center justify-between gap-4"
            style={{
              background: "#141412",
              color: "#F3F1EC",
            }}
          >
            <span className="text-xs font-semibold">Linyi Pro 全量合集（一次买断）</span>
            <span className="font-mono-num text-xl font-semibold" style={{ color: "#DA523B" }}>
              ¥699
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

type CellVal = boolean | string;

interface MatrixGroup {
  title: string;
  rows: {
    feature: string;
    uiYearly: CellVal;
    uiLifetime: CellVal;
    orientalKit: CellVal;
    aiKit: CellVal;
    bundle: CellVal;
  }[];
}

function renderCell(val: CellVal, accent = false) {
  if (val === true) {
    return (
      <Check
        className="w-4 h-4 mx-auto"
        style={{ color: accent ? "var(--accent)" : "var(--fg-primary)" }}
        aria-label="支持"
      />
    );
  }
  if (val === false) {
    return <Minus className="w-3.5 h-3.5 mx-auto opacity-30" aria-label="不包含" />;
  }
  return (
    <span
      className="font-mono-num text-[11px]"
      style={{ color: accent ? "var(--accent)" : "var(--fg-secondary)" }}
    >
      {val}
    </span>
  );
}

export interface LicenseComparisonTableProps {
  uiProCount: number;
  orientalProCount: number;
  aiProCount: number;
  onSelectPlan?: (sku: Exclude<PricingSkuId, "free">) => void;
}

export function LicenseComparisonTable({
  uiProCount,
  orientalProCount,
  aiProCount,
  onSelectPlan,
}: LicenseComparisonTableProps) {
  const groups: MatrixGroup[] = [
    {
      title: "组件与区块目录",
      rows: [
        {
          feature: "基础原语与开源体验组件（MIT 47 个）",
          uiYearly: true,
          uiLifetime: true,
          orientalKit: true,
          aiKit: true,
          bundle: true,
        },
        {
          feature: `光学动效与整页区块 Pro（${uiProCount} 个）`,
          uiYearly: true,
          uiLifetime: true,
          orientalKit: false,
          aiKit: false,
          bundle: true,
        },
        {
          feature: `东方雅集历代器物与材质 Pro（${orientalProCount} 个）`,
          uiYearly: false,
          uiLifetime: false,
          orientalKit: true,
          aiKit: false,
          bundle: true,
        },
        {
          feature: `AI 代理高阶组件 Pro（${aiProCount} 个）`,
          uiYearly: false,
          uiLifetime: false,
          orientalKit: false,
          aiKit: true,
          bundle: true,
        },
        {
          feature: "完整整站模板（官网 / 东方器物 / 代理工作台 / 控制台）",
          uiYearly: false,
          uiLifetime: "2 套",
          orientalKit: "1 套 + 五代材质",
          aiKit: "1 套",
          bundle: "全部 4 套",
        },
        {
          feature: "完整设计 Token 与 AI 规范配置",
          uiYearly: false,
          uiLifetime: true,
          orientalKit: true,
          aiKit: true,
          bundle: true,
        },
      ],
    },
    {
      title: "交付与授权范围",
      rows: [
        {
          feature: "私有 CLI Registry 单条命令安装",
          uiYearly: true,
          uiLifetime: true,
          orientalKit: true,
          aiKit: true,
          bundle: true,
        },
        {
          feature: "个人与客户商业项目数量",
          uiYearly: "不限",
          uiLifetime: "不限",
          orientalKit: "不限",
          aiKit: "不限",
          bundle: "不限",
        },
        {
          feature: "后续新增 Pro 组件更新",
          uiYearly: "1 年内",
          uiLifetime: "UI 长期免费",
          orientalKit: "东方长期免费",
          aiKit: "AI 长期免费",
          bundle: "全量长期免费",
        },
        {
          feature: "团队多席位阶梯折扣与对公开票",
          uiYearly: "2–50 席",
          uiLifetime: "2–50 席",
          orientalKit: "2–50 席",
          aiKit: "2–50 席",
          bundle: "2–50 席",
        },
        {
          feature: "新组件需求提报与路线图投票",
          uiYearly: false,
          uiLifetime: true,
          orientalKit: true,
          aiKit: true,
          bundle: "优先排期",
        },
      ],
    },
  ];

  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-semibold tracking-tight">SKU 对比</h2>

      <div className="rounded-panel border border-line bg-surface overflow-x-auto">
        <div className="min-w-[820px]">
          <div className="grid grid-cols-14 border-b border-line text-xs">
            <div className="col-span-4 px-5 py-4 font-medium text-fg-secondary flex items-end">
              能力项
            </div>
            <div className="col-span-2 px-3 py-4 text-center space-y-1">
              <div className="font-semibold text-fg">UI 年度</div>
              <div className="font-mono-num text-[11px] text-fg-muted">¥299/年</div>
            </div>
            <div className="col-span-2 px-3 py-4 text-center space-y-1">
              <div className="font-semibold text-fg">UI 买断</div>
              <div className="font-mono-num text-[11px] text-fg-muted">¥499</div>
            </div>
            <div className="col-span-2 px-3 py-4 text-center space-y-1">
              <div className="font-semibold text-fg">东方雅集</div>
              <div className="font-mono-num text-[11px] text-fg-muted">¥399</div>
            </div>
            <div className="col-span-2 px-3 py-4 text-center space-y-1">
              <div className="font-semibold text-fg">AI 套件</div>
              <div className="font-mono-num text-[11px] text-fg-muted">¥399</div>
            </div>
            <div
              className="col-span-2 px-3 py-4 text-center space-y-1 border-l border-accent-border"
              style={{ background: "var(--accent-soft)" }}
            >
              <div className="font-semibold text-accent">Pro 全量</div>
              <div className="font-mono-num text-[11px] text-fg">¥699</div>
            </div>
          </div>

          {groups.map((group) => (
            <div key={group.title}>
              <div
                className="px-5 py-2 font-mono-num text-[11px] font-medium border-b border-line"
                style={{ background: "var(--bg-surface-2)", color: "var(--fg-secondary)" }}
              >
                {group.title}
              </div>

              {group.rows.map((row) => (
                <div
                  key={row.feature}
                  className="grid grid-cols-14 items-center text-xs border-b border-line"
                >
                  <div className="col-span-4 px-5 py-3.5 text-fg">{row.feature}</div>
                  <div className="col-span-2 px-3 py-3.5 text-center">
                    {renderCell(row.uiYearly)}
                  </div>
                  <div className="col-span-2 px-3 py-3.5 text-center">
                    {renderCell(row.uiLifetime)}
                  </div>
                  <div className="col-span-2 px-3 py-3.5 text-center">
                    {renderCell(row.orientalKit)}
                  </div>
                  <div className="col-span-2 px-3 py-3.5 text-center">
                    {renderCell(row.aiKit)}
                  </div>
                  <div
                    className="col-span-2 px-3 py-3.5 text-center border-l border-accent-border h-full flex items-center justify-center"
                    style={{ background: "var(--accent-soft)" }}
                  >
                    {renderCell(row.bundle, true)}
                  </div>
                </div>
              ))}
            </div>
          ))}

          <div className="grid grid-cols-14 items-center text-xs">
            <div className="col-span-4 px-5 py-4" />
            <div className="col-span-2 px-3 py-4 flex justify-center">
              <button
                type="button"
                onClick={() => onSelectPlan?.("ui-yearly")}
                className="lg-btn lg-clear h-8 px-3.5 text-[11px]"
              >
                <span>选择</span>
              </button>
            </div>
            <div className="col-span-2 px-3 py-4 flex justify-center">
              <button
                type="button"
                onClick={() => onSelectPlan?.("ui-lifetime")}
                className="lg-btn lg-clear h-8 px-3.5 text-[11px]"
              >
                <span>选择</span>
              </button>
            </div>
            <div className="col-span-2 px-3 py-4 flex justify-center">
              <button
                type="button"
                onClick={() => onSelectPlan?.("oriental-kit")}
                className="lg-btn lg-clear h-8 px-3.5 text-[11px]"
              >
                <span>选择</span>
              </button>
            </div>
            <div className="col-span-2 px-3 py-4 flex justify-center">
              <button
                type="button"
                onClick={() => onSelectPlan?.("ai-kit")}
                className="lg-btn lg-dark h-8 px-3.5 text-[11px]"
              >
                <span>选择</span>
              </button>
            </div>
            <div
              className="col-span-2 px-3 py-4 flex justify-center border-l border-accent-border"
              style={{ background: "var(--accent-soft)" }}
            >
              <button
                type="button"
                onClick={() => onSelectPlan?.("bundle")}
                className="lg-btn lg-accent h-8 px-3.5 text-[11px]"
              >
                <span>选择</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
