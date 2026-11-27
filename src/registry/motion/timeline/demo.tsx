"use client";

import { Timeline, type TimelineItem } from "./component";

const MILESTONES: TimelineItem[] = [
  {
    version: "0.1",
    title: "基础令牌与圆角规范",
    date: "2026.01",
    summary: "确立暖宣纸白与暖曜石黑双主题变量、20/12px 同心圆角及 1px 发丝描边体系。",
  },
  {
    version: "0.2",
    title: "薄液态玻璃主按钮",
    date: "2026.02",
    summary: "默认按钮采用 1px 细描边平面触感，薄液态玻璃与 1px 边框流光聚焦每页核心主操作。",
  },
  {
    version: "0.3",
    title: "WebGL 折射透镜",
    date: "2026.03",
    summary: "内置 Snell 曲面折射、RGB 色散与 smin 液态融合着色器，支持 60fps 实时交互。",
  },
  {
    version: "1.0",
    title: "完整组件目录发布",
    date: "2026.04",
    summary: "覆盖基础原语、光学动效、AI 代理与整页区块，支持标准 Registry 一键安装。",
  },
];

export interface TimelineDemoProps {
  compact?: boolean;
}

export function TimelineDemo({ compact = false }: TimelineDemoProps) {
  if (compact) {
    return (
      <div className="w-full max-w-[236px]">
        <Timeline items={MILESTONES} defaultActiveIndex={2} compact />
      </div>
    );
  }

  return (
    <div className="w-full max-w-md space-y-2.5">
      <Timeline items={MILESTONES} defaultActiveIndex={2} />
      <div className="text-center font-mono-num text-[11px] text-fg-muted">
        点击里程碑或使用左右方向键切换版本
      </div>
    </div>
  );
}
