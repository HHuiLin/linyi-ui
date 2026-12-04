"use client";

import * as React from "react";
import { AlertCircle, FileText, Loader2, RotateCw, Search } from "lucide-react";
import { cn } from "@/lib/cn";

export type RagPanelStatus = "idle" | "loading" | "done" | "error";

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
  query?: string;
  onQueryChange?: (query: string) => void;
  activeTag?: string;
  onActiveTagChange?: (tag: string) => void;
  selectedId?: string | null;
  onSelectChunk?: (chunk: RagChunk) => void;
  status?: RagPanelStatus;
  errorMessage?: string;
  onRetry?: () => void;
  emptyText?: string;
  compact?: boolean;
  className?: string;
}

export function RagPanel({
  chunks = DEFAULT_CHUNKS,
  query: controlledQuery,
  onQueryChange,
  activeTag: controlledTag,
  onActiveTagChange,
  selectedId,
  onSelectChunk,
  status = "done",
  errorMessage,
  onRetry,
  emptyText = "未找到匹配的知识库片段",
  compact = false,
  className,
}: RagPanelProps) {
  const [internalQuery, setInternalQuery] = React.useState("");
  const [internalTag, setInternalTag] = React.useState<string>("全部");

  const query = controlledQuery ?? internalQuery;
  const activeTag = controlledTag ?? internalTag;

  const updateQuery = (next: string) => {
    if (controlledQuery === undefined) setInternalQuery(next);
    onQueryChange?.(next);
  };

  const updateTag = (next: string) => {
    if (controlledTag === undefined) setInternalTag(next);
    onActiveTagChange?.(next);
  };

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
      <div
        className={cn(
          "w-full max-w-[260px] rounded-well border border-line bg-surface p-3 space-y-2",
          className
        )}
      >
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
    <div
      data-status={status}
      className={cn(
        "w-full max-w-lg rounded-panel border border-line bg-surface p-4 space-y-3.5",
        className
      )}
    >
      <div className="flex items-center gap-2 rounded-control border border-line-strong bg-well px-3 h-9">
        {status === "loading" ? (
          <Loader2 className="h-3.5 w-3.5 text-accent animate-spin motion-reduce:animate-none flex-shrink-0" aria-hidden="true" />
        ) : (
          <Search className="h-3.5 w-3.5 text-fg-muted flex-shrink-0" aria-hidden="true" />
        )}
        <input
          type="text"
          value={query}
          onChange={(e) => updateQuery(e.target.value)}
          placeholder="筛选命中文档或关键词..."
          aria-label="筛选知识库片段"
          className="flex-1 bg-transparent text-xs text-fg outline-none"
        />
        <span className="font-mono-num text-[10px] text-fg-muted">{filtered.length}</span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="文档分类">
        {tags.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={activeTag === t}
            onClick={() => updateTag(t)}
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

      {status === "error" ? (
        <div
          role="alert"
          className="rounded-well border border-danger-border bg-danger-soft p-3 flex items-center justify-between gap-2 text-xs text-danger"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
            <span>{errorMessage ?? "知识库检索失败，请稍后重试"}</span>
          </span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1 rounded-pill border border-danger-border px-2.5 py-1 text-[11px] cursor-pointer hover:bg-surface/20"
            >
              <RotateCw className="h-3 w-3" aria-hidden="true" />
              <span>重试</span>
            </button>
          )}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-well border border-line bg-surface-2 py-6 text-center text-xs text-fg-muted">
          {emptyText}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((chunk) => {
            const pct = Math.max(0, Math.min(100, Math.round(chunk.score * 100)));
            const isSelected = selectedId === chunk.id;
            const Wrapper = onSelectChunk ? "button" : "div";
            return (
              <Wrapper
                key={chunk.id}
                {...(onSelectChunk
                  ? {
                      type: "button" as const,
                      onClick: () => onSelectChunk(chunk),
                    }
                  : {})}
                className={cn(
                  "w-full text-left rounded-[12px] border p-3 space-y-2 transition-colors",
                  isSelected
                    ? "border-accent-border bg-accent-soft/40"
                    : "border-line-well bg-surface-2",
                  onSelectChunk && "cursor-pointer hover:border-line-strong"
                )}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="inline-flex items-center gap-1.5 font-mono-num font-medium text-fg truncate">
                    <FileText className="h-3.5 w-3.5 text-fg-muted flex-shrink-0" aria-hidden="true" />
                    <span className="truncate">{chunk.source}</span>
                  </span>
                  <span className="font-mono-num text-success flex-shrink-0">{pct}%</span>
                </div>
                <p className="text-xs leading-relaxed text-fg-secondary">{chunk.excerpt}</p>
                <div
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={pct}
                  aria-label={`${chunk.source} 相关度`}
                  className="h-1 w-full rounded-full bg-well overflow-hidden"
                >
                  <div
                    className="h-full w-full origin-left rounded-full bg-accent transition-transform duration-200"
                    style={{ transform: `scaleX(${pct / 100})` }}
                  />
                </div>
              </Wrapper>
            );
          })}
        </div>
      )}
    </div>
  );
}
