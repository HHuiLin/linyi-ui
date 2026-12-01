"use client";

import { Blocks, Bot, Gauge } from "lucide-react";
import { SpotlightCard, type SpotlightCardProps } from "./component";

export interface SpotlightCardDemoProps {
  variant?: SpotlightCardProps["variant"];
  size?: number;
  borderGlow?: boolean;
  compact?: boolean;
}

const CARDS = [
  { icon: Blocks, title: "源码进项目", body: "命令行写入组件文件，依赖与主题一并声明。" },
  { icon: Gauge, title: "只动合成层", body: "指针光效只写 CSS 变量，不触发重渲染。" },
  { icon: Bot, title: "代理可读", body: "MCP 返回属性契约，生成代码直接可用。" },
];

export function SpotlightCardDemo({ variant = "surface", size = 320, borderGlow = true, compact = false }: SpotlightCardDemoProps) {
  const cards = compact ? CARDS.slice(0, 2) : CARDS;
  return (
    <div className="grid w-full max-w-[720px] gap-3 sm:grid-cols-3">
      {cards.map(({ icon: Icon, title, body }) => (
        <SpotlightCard key={title} variant={variant} size={size} borderGlow={borderGlow} className="p-4">
          <Icon className="mb-3 size-4 opacity-70" aria-hidden="true" />
          <h3 className="text-sm font-semibold">{title}</h3>
          <p className="mt-1 text-xs leading-relaxed opacity-70">{body}</p>
        </SpotlightCard>
      ))}
    </div>
  );
}
