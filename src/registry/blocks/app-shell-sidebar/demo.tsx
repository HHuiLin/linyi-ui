"use client";

import * as React from "react";
import { Bell, BookOpen, Boxes, CreditCard, Gauge, KeyRound, LayoutDashboard, ScrollText, Settings, Users } from "lucide-react";
import { AppShellSidebar, type ShellNavGroup, type ShellNavItem } from "./component";

const WORKSPACES = [
  { id: "studio", name: "Linyi Studio", description: "团队版 · 12 位成员" },
  { id: "lab", name: "实验工作区", description: "免费版 · 3 位成员" },
  { id: "client", name: "客户交付组", description: "企业版 · 48 位成员" },
];

const NAV: ShellNavGroup[] = [
  {
    id: "main",
    label: "工作台",
    items: [
      { id: "overview", label: "概览", icon: <LayoutDashboard /> },
      { id: "projects", label: "项目", icon: <Boxes />, badge: 8 },
      {
        id: "analytics",
        label: "分析",
        icon: <Gauge />,
        children: [
          { id: "traffic", label: "流量" },
          { id: "funnel", label: "转化漏斗" },
          { id: "retention", label: "留存" },
        ],
      },
      { id: "docs", label: "文档", icon: <BookOpen /> },
    ],
  },
  {
    id: "admin",
    label: "管理",
    items: [
      { id: "members", label: "成员与角色", icon: <Users /> },
      { id: "billing", label: "账单", icon: <CreditCard /> },
      { id: "audit", label: "审计日志", icon: <ScrollText /> },
      {
        id: "settings",
        label: "设置",
        icon: <Settings />,
        children: [
          { id: "general", label: "常规" },
          { id: "keys", label: "访问密钥", icon: <KeyRound /> },
        ],
      },
    ],
  },
];

function labelOf(items: ShellNavItem[], id: string, trail: string[] = []): string[] {
  for (const item of items) {
    if (item.id === id) return [...trail, item.label];
    if (item.children) {
      const found = labelOf(item.children, id, [...trail, item.label]);
      if (found.length) return found;
    }
  }
  return [];
}

export function AppShellSidebarDemo({ compact = false }: { compact?: boolean }) {
  const [active, setActive] = React.useState("funnel");
  const [searchCount, setSearchCount] = React.useState(0);
  const trail = labelOf(NAV.flatMap((g) => g.items), active);

  return (
    <div className={`w-full overflow-hidden border-y border-line ${compact ? "h-[420px]" : "h-[600px]"}`}>
      <AppShellSidebar
        workspaces={WORKSPACES}
        navGroups={NAV}
        activeItemId={active}
        onNavigate={(item) => setActive(item.id)}
        defaultCollapsed={compact}
        breadcrumbs={[{ label: "Linyi Studio", href: "#" }, ...trail.map((label) => ({ label }))]}
        onSearchOpen={() => setSearchCount((n) => n + 1)}
        searchShortcut="⌘K"
        headerActions={
          <button
            type="button"
            aria-label="通知"
            className="inline-flex size-9 cursor-pointer items-center justify-center rounded-[8px] text-fg-secondary outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent [@media(hover:hover)_and_(pointer:fine)]:hover:bg-well"
          >
            <Bell aria-hidden="true" className="size-4" />
          </button>
        }
        user={{ name: "林一", email: "lin@example.com" }}
      >
        <div className="space-y-4 p-5">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-fg">{trail.at(-1)}</h2>
            {searchCount > 0 && (
              <p role="status" className="mt-1 text-xs text-fg-secondary">
                已打开搜索 {searchCount} 次。
              </p>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {["本周访问", "新增项目", "待处理审批"].map((label, i) => (
              <div key={label} className="rounded-well border border-line bg-surface p-4">
                <p className="text-xs text-fg-muted">{label}</p>
                <p className="mt-2 font-mono-num text-xl font-semibold text-fg">{[12840, 6, 3][i].toLocaleString("zh-CN")}</p>
              </div>
            ))}
          </div>
        </div>
      </AppShellSidebar>
    </div>
  );
}
