"use client";

import { Separator, type SeparatorProps } from "./component";

export interface SeparatorDemoProps {
  orientation?: SeparatorProps["orientation"];
  tone?: SeparatorProps["tone"];
  compact?: boolean;
}

export function SeparatorDemo({
  orientation = "horizontal",
  tone = "subtle",
  compact = false,
}: SeparatorDemoProps) {
  if (compact) {
    return (
      <div className="w-full max-w-[210px] space-y-2.5">
        <Separator tone={tone} label="分段标识" />
        <div className="flex items-center justify-center gap-3 text-xs text-fg-secondary">
          <span>文档</span>
          <Separator orientation="vertical" tone={tone} className="h-3.5" />
          <span>源码</span>
          <Separator orientation="vertical" tone={tone} className="h-3.5" />
          <span>清单</span>
        </div>
      </div>
    );
  }

  if (orientation === "vertical") {
    return (
      <div className="inline-flex items-center gap-4 rounded-well border border-line bg-surface px-4 py-2.5 text-xs text-fg">
        <span>基础原语</span>
        <Separator orientation="vertical" tone={tone} className="h-4" />
        <span>语义变量</span>
        <Separator orientation="vertical" tone={tone} className="h-4" />
        <span>静态导出</span>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm rounded-well border border-line bg-surface p-4 space-y-3">
      <div>
        <p className="text-xs font-medium text-fg">设计系统基础层</p>
        <p className="mt-0.5 text-[11px] text-fg-muted">
          统一语义色彩、信息密度与控件高度尺度。
        </p>
      </div>
      <Separator tone={tone} />
      <div className="flex items-center gap-3 text-xs text-fg-secondary">
        <span>东方素宣</span>
        <Separator orientation="vertical" tone={tone} className="h-3.5" />
        <span>端砚黑漆</span>
        <Separator orientation="vertical" tone={tone} className="h-3.5" />
        <span>现代中性</span>
      </div>
      <Separator tone={tone} label="或继续浏览" />
      <p className="text-center text-[11px] text-fg-muted">
        所有分割线自动跟随主题对比度变量
      </p>
    </div>
  );
}
