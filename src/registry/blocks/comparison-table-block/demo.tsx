"use client";

import * as React from "react";
import { ComparisonTableBlock, type ComparisonGroup, type ComparisonPlan } from "./component";

const PLANS: ComparisonPlan[] = [
  { id: "free", name: "免费版", price: "¥0", period: "/ 月", action: { label: "开始使用" } },
  { id: "team", name: "团队版", price: "¥79", period: "/ 人·月", highlight: true, badge: "推荐", action: { label: "试用 14 天" } },
  { id: "enterprise", name: "企业版", price: "按需报价", action: { label: "联系销售" } },
];

const GROUPS: ComparisonGroup[] = [
  {
    id: "basics",
    label: "基础",
    rows: [
      { id: "projects", label: "项目数量", values: { free: "3", team: "不限", enterprise: "不限" } },
      { id: "members", label: "成员上限", values: { free: "5", team: "50", enterprise: "不限" } },
      { id: "storage", label: "存储空间", hint: "附件与版本历史合计", values: { free: "2 GB", team: "100 GB", enterprise: "1 TB" } },
      { id: "export", label: "导出 PDF 与图片", values: { free: true, team: true, enterprise: true } },
    ],
  },
  {
    id: "collab",
    label: "协作",
    rows: [
      { id: "comments", label: "评论与提及", values: { free: true, team: true, enterprise: true } },
      { id: "history", label: "版本历史", values: { free: "7 天", team: "1 年", enterprise: "不限" } },
      { id: "roles", label: "自定义角色", values: { free: false, team: true, enterprise: true } },
    ],
  },
  {
    id: "security",
    label: "安全与合规",
    rows: [
      { id: "sso", label: "单点登录", values: { free: false, team: false, enterprise: true } },
      { id: "audit", label: "审计日志", values: { free: false, team: "90 天", enterprise: "不限" } },
      { id: "sla", label: "服务可用性承诺", values: { free: false, team: false, enterprise: "99.9%" } },
    ],
  },
];

export function ComparisonTableBlockDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div
      tabIndex={0}
      aria-label="方案能力对比演示，可在区域内滚动"
      className={`w-full overflow-y-auto overscroll-contain bg-canvas outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${compact ? "h-[420px]" : "h-[640px]"}`}
    >
      <ComparisonTableBlock
        eyebrow="方案对比"
        title="按团队规模选择方案"
        description="所有方案都包含核心编辑能力，差别在协作规模与安全管控。"
        plans={PLANS}
        groups={GROUPS}
      />
    </div>
  );
}
