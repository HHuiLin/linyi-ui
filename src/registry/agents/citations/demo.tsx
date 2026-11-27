"use client";

import { Citations, type CitationSource } from "./component";

export interface CitationsDemoProps {
  compact?: boolean;
}

const SOURCES: CitationSource[] = [
  {
    id: "globals",
    label: "globals.css",
    title: "设计令牌与光学玻璃样式",
    location: "src/app/globals.css · L10-L77",
    excerpt: "通过 Tailwind v4 @theme inline 暴露表面、描边、圆角与语义状态令牌。",
    relevance: "匹配 98%",
    kind: "file",
  },
  {
    id: "motion",
    label: "motion.ts",
    title: "统一物理弹簧参数",
    location: "src/lib/motion.ts · L7-L31",
    excerpt: "SPRING_SNAPPY 与 SPRING_SMOOTH 分别用于高频点击反馈与容器高度展开。",
    relevance: "匹配 92%",
    kind: "file",
  },
  {
    id: "base-ui",
    label: "Base UI",
    title: "无样式可访问原语规范",
    location: "base-ui.com/react/overview",
    excerpt: "通过 Portal 与 Positioner 管理浮层边界与焦点回退，确保键盘完整可达。",
    relevance: "匹配 87%",
    kind: "web",
    href: "https://base-ui.com",
  },
];

export function CitationsDemo({ compact = false }: CitationsDemoProps) {
  if (compact) {
    return (
      <div className="w-full max-w-[248px]">
        <Citations sources={SOURCES} defaultActiveId="globals" compact />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[460px] space-y-3">
      <p className="m-0 text-[13px] leading-relaxed text-fg-secondary">
        组件采用同心圆角与发丝描边体系，并复用统一的弹簧物理曲线与浮层定位原语。点击下方编号可展开对应依据：
      </p>
      <Citations sources={SOURCES} defaultActiveId="globals" />
    </div>
  );
}
