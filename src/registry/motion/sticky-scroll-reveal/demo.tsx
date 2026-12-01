"use client";

import * as React from "react";
import { StickyScrollReveal, type StickyScrollItem } from "./component";

export interface StickyScrollRevealDemoProps {
  compact?: boolean;
}

function Panel({ label, rows, tone }: { label: string; rows: string[]; tone: string }) {
  return (
    <div className="flex aspect-[4/3] flex-col gap-2 p-4">
      <span className="text-[11px] text-fg-muted">{label}</span>
      {rows.map((row, i) => (
        <div key={row} className="flex items-center gap-2 rounded-well border border-line bg-well px-3 py-2 text-xs text-fg">
          <span aria-hidden="true" className={`size-2 rounded-pill ${tone}`} style={{ opacity: 1 - i * 0.2 }} />
          {row}
        </div>
      ))}
    </div>
  );
}

const ITEMS: StickyScrollItem[] = [
  {
    id: "install",
    title: "从命令行添加",
    description: "源码直接写进项目，依赖与主题样式一并声明，改起来没有黑盒。",
    visual: <Panel label="终端" tone="bg-success" rows={["npx shadcn@latest add @linyi-ui/drawer", "写入 components/linyi/drawer.tsx", "已添加 linyi-theme"]} />,
  },
  {
    id: "theme",
    title: "切换主题预设",
    description: "东方素宣、端砚黑漆与两套中性预设共用一套语义变量，组件不用改一行。",
    visual: <Panel label="预设" tone="bg-accent" rows={["东方素宣", "端砚黑漆", "中性浅色", "中性深色"]} />,
  },
  {
    id: "agent",
    title: "让代理读懂组件",
    description: "MCP 服务返回属性契约与设计规范，代理生成的代码直接可用。",
    visual: <Panel label="MCP" tone="bg-info" rows={["search_components", "get_component", "get_design_rules"]} />,
  },
];

export function StickyScrollRevealDemo({ compact = false }: StickyScrollRevealDemoProps) {
  const scroller = React.useRef<HTMLDivElement | null>(null);
  const [active, setActive] = React.useState(ITEMS[0].id);

  return (
    <div className="w-full space-y-1.5">
      <div
        ref={scroller}
        tabIndex={0}
        aria-label="产品能力介绍"
        className={`w-full overflow-y-auto rounded-well border border-line bg-canvas px-6 outline-none focus-visible:ring-2 focus-visible:ring-accent ${compact ? "h-64" : "h-80"}`}
      >
        <div className="h-16" />
        <StickyScrollReveal items={ITEMS} container={scroller} onActiveChange={setActive} stepHeight="16rem" stickyTop="2rem" />
        <div className="h-24" />
      </div>
      {!compact && <p className="text-center font-mono-num text-[11px] text-fg-muted">当前：{active}</p>}
    </div>
  );
}
