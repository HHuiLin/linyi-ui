"use client";

import * as React from "react";
import { Search, FileText } from "lucide-react";
import { cn } from "@/lib/cn";

export interface RagChunk {
  id: string;
  source: string;
  score: number;
  excerpt: string;
  tag: string;
}

const DEFAULT_CHUNKS: RagChunk[] = [
  {
    id: "c1",
    source: "DESIGN_PRINCIPLES.md",
    score: 0.96,
    tag: "规范",
    excerpt: "默认暖宣纸白与暖曜石黑双主题，层级依靠 1px 细描边与微弱明度差建立。",
  },
  {
    id: "c2",
    source: "scripts/build-registry.ts",
    score: 0.91,
    tag: "工程",
    excerpt: "自动扫描 src/registry 下的 meta.ts 并生成 shadcn 兼容 JSON 与静态源码索引。",
  },
  {
    id: "c3",
    source: "src/lib/motion.ts",
    score: 0.84,
    tag: "动效",
    excerpt: "全站共享 SPRING_SNAPPY 与 SPRING_SMOOTH 弹簧参数，默认接入减弱动效策略。",
  },
];

export interface RagPanelProps {
  chunks?: RagChunk[];
  compact?: boolean;
  className?: string;
}

export function RagPanel({
  chunks = DEFAULT_CHUNKS,
  compact = false,
  className,
}: RagPanelProps) {
  const [query, setQuery] = React.useState("");
  const [activeTag, setActiveTag] = React.useState<string>("全部");

  const tags = ["全部", ...Array.from(new Set(chunks.map((c) => c.tag)))];
  const filtered = chunks.filter((c) => {
    const matchTag = activeTag === "全部" || c.tag === activeTag;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q || c.source.toLowerCase().includes(q) || c.excerpt.toLowerCase().includes(q);
    return matchTag && matchQuery;
  });

  if (compact) {
    return (
      <div className={cn("w-full max-w-[260px] rounded-well border border-line bg-surface p-3 space-y-2", className)}>
        <div className="flex items-center justify-between text-[10px]">
          <span className="font-medium text-fg">知识库命中</span>
          <span className="font-mono-num text-accent">{chunks.length} 片段</span>
        </div>
        <div className="space-y-1.5">
          {chunks.slice(0, 2).map((c) => (
            <div key={c.id} className="flex items-center justify-between gap-2 text-[10px]">
              <span className="truncate text-fg-secondary">{c.source}</span>
              <span className="font-mono-num text-success">{Math.round(c.score * 100)}%</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("w-full max-w-lg rounded-panel border border-line bg-surface p-4 space-y-3.5", className)}>
      <div className="flex items-center gap-2 rounded-control border border-line-strong bg-well px-3 h-9">
        <Search className="h-3.5 w-3.5 text-fg-muted flex-shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="筛选命中文档或关键词..."
          aria-label="筛选知识库片段"
          className="flex-1 bg-transparent text-xs text-fg outline-none"
        />
        <span className="font-mono-num text-[10px] text-fg-muted">{filtered.length}</span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {tags.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setActiveTag(t)}
            className={cn(
              "rounded-pill border px-2.5 py-1 text-[11px] cursor-pointer transition-colors",
              activeTag === t
                ? "border-accent-border bg-accent-soft text-accent font-medium"
                : "border-line bg-surface-2 text-fg-secondary hover:border-line-strong"
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.map((chunk) => (
          <div
            key={chunk.id}
            className="rounded-[12px] border border-line-well bg-surface-2 p-3 space-y-2"
          >
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1.5 font-mono-num font-medium text-fg truncate">
                <FileText className="h-3.5 w-3.5 text-fg-muted flex-shrink-0" />
                <span className="truncate">{chunk.source}</span>
              </span>
              <span className="font-mono-num text-success flex-shrink-0">
                {Math.round(chunk.score * 100)}%
              </span>
            </div>
            <p className="text-xs leading-relaxed text-fg-secondary">{chunk.excerpt}</p>
            <div className="h-1 w-full rounded-full bg-well overflow-hidden">
              <div
                className="h-full rounded-full bg-accent"
                style={{ width: `${Math.round(chunk.score * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
