"use client";

import * as React from "react";
import { ScrollProgress, type ScrollProgressProps } from "./component";

export interface ScrollProgressDemoProps {
  tone?: ScrollProgressProps["tone"];
  thickness?: ScrollProgressProps["thickness"];
  instant?: boolean;
  compact?: boolean;
}

const SECTIONS = [
  { title: "一、安装", body: "用 shadcn 命令行添加组件，源码直接落在项目里，可以随意改。" },
  { title: "二、主题", body: "四套预设通过 data-preset 与 data-theme 切换，组件只读取语义变量。" },
  { title: "三、动效", body: "统一从 @/lib/motion 引用缓动与弹簧，只动 transform、opacity 与 clipPath。" },
  { title: "四、测试", body: "演示冒烟与无障碍用例自动覆盖新组件，交互用例按模板补齐。" },
  { title: "五、发布", body: "构建前依次执行写作检查、清单校验与属性契约提取。" },
];

export function ScrollProgressDemo({ tone = "accent", thickness = "regular", instant = false, compact = false }: ScrollProgressDemoProps) {
  const scroller = React.useRef<HTMLDivElement | null>(null);

  return (
    <div
      ref={scroller}
      tabIndex={0}
      aria-label="接入指南"
      className={`relative w-full max-w-[420px] overflow-y-auto rounded-well border border-line bg-surface outline-none focus-visible:ring-2 focus-visible:ring-accent ${compact ? "h-44" : "h-64"}`}
    >
      <ScrollProgress container={scroller} position="sticky" tone={tone} thickness={thickness} instant={instant} />
      <article className="space-y-5 px-5 py-4">
        <h3 className="text-sm font-semibold text-fg">接入指南</h3>
        {SECTIONS.map((s) => (
          <section key={s.title} className="space-y-1.5">
            <h4 className="text-xs font-medium text-fg">{s.title}</h4>
            <p className="text-xs leading-relaxed text-fg-secondary">{s.body}</p>
            <p className="text-xs leading-relaxed text-fg-muted">{s.body}</p>
          </section>
        ))}
      </article>
    </div>
  );
}
