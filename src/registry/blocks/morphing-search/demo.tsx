"use client";

import * as React from "react";
import { BookOpen, Blocks, Bot, CreditCard, FolderOpen, KeyRound, Palette, Rocket, Settings2, Users } from "lucide-react";
import { MorphingSearch, type MorphingSearchItem } from "./component";

const ITEMS: MorphingSearchItem[] = [
  { id: "folder", title: "项目文件夹", description: "区块 · 文件与预览", group: "组件", keywords: ["文件", "folder"], icon: FolderOpen },
  { id: "motion", title: "动效组件", description: "合集 · 交互原语", group: "组件", keywords: ["动画", "motion"], icon: Blocks },
  { id: "agents", title: "AI 代理界面", description: "合集 · 对话与工具调用", group: "组件", keywords: ["ai", "对话"], icon: Bot },
  { id: "install", title: "安装指南", description: "文档 · 加入第一个组件", group: "文档", keywords: ["安装", "setup"], icon: BookOpen },
  { id: "tokens", title: "设计令牌", description: "文档 · 颜色、字体与动效", group: "文档", keywords: ["主题", "颜色", "token"], icon: Palette },
  { id: "deploy", title: "发布到线上", description: "文档 · 静态导出与托管", group: "文档", keywords: ["部署", "deploy"], icon: Rocket },
  { id: "members", title: "成员与权限", description: "设置 · 邀请同事、分配角色", group: "设置", keywords: ["团队", "角色"], icon: Users },
  { id: "billing", title: "账单与发票", description: "设置 · 套餐、付款方式", group: "设置", keywords: ["付费", "发票"], icon: CreditCard },
  { id: "keys", title: "接口密钥", description: "设置 · 创建与轮换", group: "设置", keywords: ["api", "密钥"], icon: KeyRound },
  { id: "prefs", title: "偏好设置", description: "设置 · 语言、主题与通知", group: "设置", keywords: ["主题", "语言"], icon: Settings2 },
];

const RECENT = ["设计令牌", "账单"];

export interface MorphingSearchDemoProps {
  compact?: boolean;
}

export function MorphingSearchDemo({ compact = false }: MorphingSearchDemoProps) {
  const [picked, setPicked] = React.useState<string | null>(null);

  return (
    <div className={compact ? "relative flex h-[380px] w-full max-w-3xl flex-col" : "relative flex h-[460px] w-full max-w-3xl flex-col"}>
      <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3">
        <span className="shrink-0 whitespace-nowrap text-sm font-semibold text-fg">晨岚文档</span>
        {!compact && (
          <nav aria-label="站点导航" className="hidden shrink-0 items-center gap-4 whitespace-nowrap text-sm text-fg-muted md:flex">
            <span>组件</span>
            <span>指南</span>
            <span>更新</span>
          </nav>
        )}
        <div className="ml-auto flex items-center gap-2">
          {!compact && <MorphingSearch items={ITEMS} recent={RECENT} placeholder="搜索组件和文档" align="end" onSelect={(item) => setPicked(item.title)} />}
          <MorphingSearch
            items={ITEMS}
            recent={RECENT}
            placeholder="搜索组件和文档"
            iconOnly
            shortcut={compact ? "/" : false}
            align="end"
            panelWidth={compact ? 320 : 400}
            onSelect={(item) => setPicked(item.title)}
          />
        </div>
      </div>
      <p className="mt-auto text-center text-xs text-fg-muted" aria-live="polite">
        {picked ? `已打开：${picked}` : "点搜索框，或按 / 键打开"}
      </p>
    </div>
  );
}
