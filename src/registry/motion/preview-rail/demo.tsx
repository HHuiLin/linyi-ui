"use client";

import * as React from "react";
import { PreviewRail, type PreviewRailItem } from "./component";

const CHAPTERS: PreviewRailItem[] = [
  { id: "copy", label: "文案", description: "按钮、说明和文档怎么写" },
  { id: "principles", label: "设计原则", description: "决定留什么、删什么" },
  { id: "visual", label: "视觉", description: "颜色、圆角和材质" },
  { id: "motion", label: "动效", description: "动画、加载和预览舞台" },
  { id: "a11y", label: "无障碍", description: "键盘、触屏和手机宽窄" },
  { id: "contract", label: "组件契约", description: "新增一个组件要交付什么" },
  { id: "testing", label: "测试", description: "提交前跑哪些检查" },
];

export interface PreviewRailDemoProps {
  orientation?: "vertical" | "horizontal";
  highlightActive?: boolean;
  compact?: boolean;
}

export function PreviewRailDemo({ orientation = "vertical", highlightActive = true, compact = false }: PreviewRailDemoProps) {
  const [value, setValue] = React.useState("motion");
  const current = CHAPTERS.find((item) => item.id === value);
  const items = compact ? CHAPTERS.slice(0, 5) : CHAPTERS;

  return (
    <div className={orientation === "vertical" ? "flex w-full max-w-sm items-center gap-6 py-2" : "flex w-full max-w-sm flex-col items-center gap-4 pt-24"}>
      <PreviewRail
        aria-label="规范章节"
        items={items}
        value={value}
        onValueChange={setValue}
        orientation={orientation}
        highlightActive={highlightActive}
      />
      {!compact && (
        <p className="text-xs text-fg-secondary" aria-live="polite">
          正在看：<span className="text-fg">{current?.label}</span>
        </p>
      )}
    </div>
  );
}
