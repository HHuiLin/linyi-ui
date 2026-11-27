"use client";

import * as React from "react";
import { Check, RotateCcw } from "lucide-react";
import { FloatingActionBar } from "./component";
import { cn } from "@/lib/cn";

export interface FloatingActionBarDemoProps {
  compact?: boolean;
}

interface SelectableRow {
  id: string;
  name: string;
  code: string;
  status: string;
}

const INITIAL_ROWS: SelectableRow[] = [
  { id: "r-1", name: "液态玻璃按钮", code: "U.01", status: "已发布" },
  { id: "r-2", name: "Bento 指标大屏", code: "B.03", status: "已发布" },
  { id: "r-3", name: "灵动岛状态条", code: "B.04", status: "草稿" },
  { id: "r-4", name: "项目文件夹", code: "B.07", status: "已发布" },
];

export function FloatingActionBarDemo({ compact = false }: FloatingActionBarDemoProps) {
  const [compactCount, setCompactCount] = React.useState(2);
  const [rows, setRows] = React.useState<SelectableRow[]>(INITIAL_ROWS);
  const [selectedIds, setSelectedIds] = React.useState<string[]>(["r-1", "r-2"]);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  if (compact) {
    return (
      <div className="flex flex-col items-center gap-2.5">
        {compactCount === 0 ? (
          <button
            type="button"
            onClick={() => setCompactCount(2)}
            className="cursor-pointer rounded-pill border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-fg shadow-panel transition-colors hover:bg-well"
          >
            重新选中 2 项
          </button>
        ) : (
          <FloatingActionBar
            selectedCount={compactCount}
            compact
            onCopy={() => setCompactCount((c) => c + 1)}
            onArchive={() => setCompactCount((c) => Math.max(1, c - 1))}
            onDelete={() => setCompactCount(0)}
            onClear={() => setCompactCount(0)}
          />
        )}
      </div>
    );
  }

  const allSelected = rows.length > 0 && selectedIds.length === rows.length;

  const toggleRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(rows.map((r) => r.id));
    }
  };

  const handleCopy = () => {
    setFeedback(`已复制 ${selectedIds.length} 条组件配置到剪贴板`);
  };

  const handleArchive = () => {
    setRows((prev) =>
      prev.map((row) =>
        selectedIds.includes(row.id) ? { ...row, status: "已归档" } : row
      )
    );
    setFeedback(`已归档 ${selectedIds.length} 个条目`);
    setSelectedIds([]);
  };

  const handleDelete = () => {
    const count = selectedIds.length;
    setRows((prev) => prev.filter((row) => !selectedIds.includes(row.id)));
    setSelectedIds([]);
    setFeedback(`已移除 ${count} 个条目`);
  };

  const handleReset = () => {
    setRows(INITIAL_ROWS);
    setSelectedIds(["r-1", "r-2"]);
    setFeedback(null);
  };

  return (
    <div className="relative flex w-full max-w-lg flex-col gap-3 pb-16">
      <div className="overflow-hidden rounded-panel border border-line bg-surface shadow-panel">
        <div className="flex items-center justify-between border-b border-line bg-surface-2 px-4 py-2.5">
          <button
            type="button"
            onClick={toggleAll}
            className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-fg"
          >
            <span
              className={cn(
                "flex h-4 w-4 items-center justify-center rounded-[5px] border transition-colors",
                allSelected
                  ? "border-accent bg-accent text-accent-fg"
                  : "border-line-strong bg-surface"
              )}
            >
              {allSelected && <Check className="h-3 w-3" />}
            </span>
            <span>全选条目</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="font-mono-num text-[11px] text-fg-muted">
              {selectedIds.length} / {rows.length}
            </span>
            {rows.length < INITIAL_ROWS.length && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex cursor-pointer items-center gap-1 rounded-pill border border-line bg-surface px-2.5 py-0.5 text-[11px] text-fg-secondary hover:text-fg"
              >
                <RotateCcw className="h-3 w-3" />
                <span>恢复</span>
              </button>
            )}
          </div>
        </div>

        <div className="divide-y divide-line">
          {rows.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <span className="text-xs text-fg-muted">列表已清空</span>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex cursor-pointer items-center gap-1 rounded-pill border border-line-strong bg-surface-2 px-3 py-1 text-xs text-fg hover:bg-well"
              >
                <RotateCcw className="h-3 w-3" />
                <span>恢复示例数据</span>
              </button>
            </div>
          ) : (
            rows.map((row) => {
              const checked = selectedIds.includes(row.id);
              return (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => toggleRow(row.id)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors",
                    checked ? "bg-accent-soft/45" : "hover:bg-surface-2"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "flex h-4 w-4 items-center justify-center rounded-[5px] border transition-colors",
                        checked
                          ? "border-accent bg-accent text-accent-fg"
                          : "border-line-strong bg-surface"
                      )}
                    >
                      {checked && <Check className="h-3 w-3" />}
                    </span>
                    <span className="font-mono-num text-[11px] text-fg-muted">{row.code}</span>
                    <span className="text-xs font-medium text-fg">{row.name}</span>
                  </div>
                  <span className="rounded-pill border border-line bg-surface-2 px-2 py-0.5 text-[10px] text-fg-secondary">
                    {row.status}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-control border border-line bg-surface-2 px-3 py-2 text-center text-[11px] text-fg-secondary"
        >
          {feedback}
        </div>
      )}

      {/* Floating Glass Action Bar anchored at bottom center */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center">
        <div className="pointer-events-auto">
          <FloatingActionBar
            selectedCount={selectedIds.length}
            onCopy={handleCopy}
            onArchive={handleArchive}
            onDelete={handleDelete}
            onClear={() => setSelectedIds([])}
          />
        </div>
      </div>
    </div>
  );
}
