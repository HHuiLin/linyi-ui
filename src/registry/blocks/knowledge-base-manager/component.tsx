"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

export type IndexStatus = "queued" | "indexing" | "ready" | "error";

export interface KnowledgeChunk {
  id: string;
  text: string;
  tokens?: number;
}

export interface KnowledgeDocument {
  id: string;
  name: string;
  sizeLabel?: string;
  status: IndexStatus;
  /** 0 到 1，索引进度条只改 scaleX */
  progress?: number;
  error?: string;
  chunks?: KnowledgeChunk[];
}

export interface RecallHit {
  id: string;
  documentName: string;
  score: number;
  text: string;
}

export interface KnowledgeBaseManagerProps extends Omit<React.ComponentPropsWithRef<"section">, "title" | "children"> {
  documents?: KnowledgeDocument[];
  /** 受控：当前文档 */
  activeId?: string;
  defaultActiveId?: string;
  onActiveChange?: (id: string) => void;
  /** 选择文件后回调，组件不自行上传 */
  onFilesAdded?: (files: File[]) => void;
  accept?: string;
  query?: string;
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  hits?: RecallHit[];
  onSearch?: (query: string) => void;
}

const STATUS_LABEL: Record<IndexStatus, string> = {
  queued: "排队",
  indexing: "索引中",
  ready: "可检索",
  error: "失败",
};

/**
 * 知识库与切片：文档队列、索引状态、切片预览，以及顶部的相似度召回。
 */
export function KnowledgeBaseManager({
  documents = [],
  activeId: activeProp,
  defaultActiveId,
  onActiveChange,
  onFilesAdded,
  accept = ".pdf,.md,.txt",
  query: queryProp,
  defaultQuery = "",
  onQueryChange,
  hits = [],
  onSearch,
  className,
  ...props
}: KnowledgeBaseManagerProps) {
  const [innerActive, setInnerActive] = React.useState(defaultActiveId ?? documents[0]?.id ?? "");
  const activeId = activeProp ?? innerActive;
  const active = documents.find((doc) => doc.id === activeId) ?? documents[0];
  const [innerQuery, setInnerQuery] = React.useState(defaultQuery);
  const query = queryProp ?? innerQuery;
  const inputId = React.useId();

  const select = (id: string) => {
    if (activeProp === undefined) setInnerActive(id);
    onActiveChange?.(id);
  };

  const setQuery = (next: string) => {
    if (queryProp === undefined) setInnerQuery(next);
    onQueryChange?.(next);
  };

  return (
    <section className={cn("@container min-w-0 space-y-4", className)} {...props}>
      <form
        className="flex min-w-0 flex-col gap-2 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          onSearch?.(query.trim());
        }}
      >
        <label className="min-w-0 flex-1 space-y-1 text-xs">
          <span className="text-fg-muted">召回查询</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-9 w-full rounded-control border border-line bg-surface px-3 text-sm text-fg outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </label>
        <button type="submit" className="ui-btn ui-btn-accent h-9 px-4 text-xs sm:self-end">
          召回
        </button>
      </form>

      {hits.length > 0 && (
        <ul className="space-y-2" aria-label="召回结果">
          {hits.map((hit) => (
            <li key={hit.id} className="rounded-well border border-line bg-surface px-3 py-2">
              <p className="flex items-baseline justify-between gap-3 text-[11px] text-fg-muted">
                <span className="truncate">{hit.documentName}</span>
                <span className="font-mono-num">{hit.score.toFixed(2)}</span>
              </p>
              <p className="mt-1 text-sm leading-relaxed text-fg">{hit.text}</p>
            </li>
          ))}
        </ul>
      )}

      <div className="grid min-w-0 gap-4 @[800px]:grid-cols-[16rem_minmax(0,1fr)]">
        <div className="min-w-0 space-y-2">
          <label className="ui-btn ui-btn-default inline-flex h-8 cursor-pointer items-center px-3 text-xs">
            添加文档
            <input
              id={inputId}
              type="file"
              accept={accept}
              multiple
              className="sr-only"
              onChange={(event) => {
                const list = event.target.files ? [...event.target.files] : [];
                if (list.length > 0) onFilesAdded?.(list);
                event.target.value = "";
              }}
            />
          </label>
          <ul className="space-y-1" aria-label="文档">
            {documents.length === 0 && <li className="px-1 py-6 text-center text-xs text-fg-muted">还没有文档</li>}
            {documents.map((doc) => {
              const current = doc.id === active?.id;
              const progress = Math.min(1, Math.max(0, doc.progress ?? (doc.status === "ready" ? 1 : 0)));
              return (
                <li key={doc.id}>
                  <button
                    type="button"
                    aria-current={current ? "true" : undefined}
                    onClick={() => select(doc.id)}
                    className={cn(
                      "w-full rounded-well border px-2.5 py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-accent",
                      current ? "border-accent bg-surface" : "border-transparent [@media(hover:hover)_and_(pointer:fine)]:hover:bg-well"
                    )}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm text-fg">{doc.name}</span>
                      <span className="shrink-0 text-[11px] text-fg-muted">{STATUS_LABEL[doc.status]}</span>
                    </span>
                    {doc.sizeLabel && <span className="mt-0.5 block font-mono-num text-[11px] text-fg-muted">{doc.sizeLabel}</span>}
                    {(doc.status === "indexing" || doc.status === "queued") && (
                      <span
                        className="mt-2 block h-1 overflow-hidden rounded-full bg-well"
                        role="progressbar"
                        aria-label={`${doc.name} 索引进度`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={Math.round(progress * 100)}
                      >
                        <span className="block h-full w-full origin-left bg-accent" style={{ transform: `scaleX(${progress})` }} />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="min-w-0 rounded-panel border border-line bg-surface p-3">
          {!active && <p className="py-8 text-center text-sm text-fg-muted">选择一份文档查看切片</p>}
          {active && (
            <>
              <header className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-medium text-fg">{active.name}</h3>
                <p className="text-[11px] text-fg-muted">{STATUS_LABEL[active.status]}</p>
              </header>
              {active.error && <p className="mt-2 text-xs text-danger">{active.error}</p>}
              <ul className="mt-3 space-y-2" aria-label="切片">
                {(active.chunks ?? []).length === 0 && <li className="text-xs text-fg-muted">还没有切片</li>}
                {(active.chunks ?? []).map((chunk, index) => (
                  <li key={chunk.id} className="rounded-well border border-line px-3 py-2">
                    <p className="font-mono-num text-[11px] text-fg-muted">
                      #{index + 1}
                      {chunk.tokens !== undefined ? ` · ${chunk.tokens} 字` : ""}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-fg-secondary">{chunk.text}</p>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
