"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export interface FeedbackItem {
  id: string;
  author: string;
  role: string;
  category: "前端" | "独立开发" | "设计系统";
  quote: string;
}

const FEEDBACKS: FeedbackItem[] = [
  {
    id: "f1",
    author: "顾明",
    role: "前端负责人",
    category: "前端",
    quote: "源码直接通过 CLI 写入本地仓库，排查样式和改状态都没有黑盒障碍。",
  },
  {
    id: "f2",
    author: "沈青",
    role: "独立开发者",
    category: "独立开发",
    quote: "用 AI 代理组件搭完对话工作台初版只花了两天，浅深主题一次对齐。",
  },
  {
    id: "f3",
    author: "许然",
    role: "设计系统工程师",
    category: "设计系统",
    quote: "20px 外壳与 12px 内槽的同心圆角秩序非常清晰，内部团队很容易照着扩展。",
  },
  {
    id: "f4",
    author: "陆宁",
    role: "全栈工程师",
    category: "前端",
    quote: "Base UI 原语加 Tailwind v4 变量迁移成本低，在 Safari 上液态玻璃表现也一致。",
  },
];

const CATEGORIES = ["全部", "前端", "独立开发", "设计系统"] as const;

export interface TestimonialsWallProps {
  compact?: boolean;
  className?: string;
}

export function TestimonialsWall({ compact = false, className }: TestimonialsWallProps) {
  const [cat, setCat] = React.useState<(typeof CATEGORIES)[number]>("全部");
  const visible = cat === "全部" ? FEEDBACKS : FEEDBACKS.filter((f) => f.category === cat);

  if (compact) {
    return (
      <div className={cn("w-full max-w-[260px] grid grid-cols-2 gap-1.5", className)}>
        {FEEDBACKS.slice(0, 2).map((f) => (
          <div key={f.id} className="rounded-[10px] border border-line bg-surface p-2 space-y-1">
            <div className="text-[9px] font-semibold text-fg">{f.author}</div>
            <div className="text-[9px] text-fg-secondary line-clamp-2 leading-snug">{f.quote}</div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={cn("w-full max-w-2xl space-y-4", className)}>
      <div role="tablist" aria-label="评价角色筛选" className="flex flex-wrap items-center gap-1.5">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={cat === c}
            onClick={() => setCat(c)}
            className={cn(
              "rounded-pill border px-3 py-1 text-xs cursor-pointer transition-colors",
              cat === c
                ? "border-accent-border bg-accent-soft text-accent font-medium"
                : "border-line bg-surface text-fg-secondary hover:border-line-strong"
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {visible.map((item) => (
          <article
            key={item.id}
            className="rounded-panel border border-line bg-surface p-4 flex flex-col justify-between gap-4"
          >
            <p className="text-xs leading-relaxed text-fg">{item.quote}</p>
            <div className="flex items-center justify-between pt-3 border-t border-line text-[11px]">
              <span className="font-medium text-fg">{item.author}</span>
              <span className="text-fg-muted">{item.role}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
