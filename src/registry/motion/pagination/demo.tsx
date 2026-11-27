"use client";

import { useState } from "react";
import { Pagination } from "./component";

export interface PaginationDemoProps {
  compact?: boolean;
}

export function PaginationDemo({ compact = false }: PaginationDemoProps) {
  const [compactPage, setCompactPage] = useState(2);
  const [fullPage, setFullPage] = useState(5);
  const [totalPages, setTotalPages] = useState(12);

  if (compact) {
    return (
      <Pagination
        totalPages={5}
        page={compactPage}
        onPageChange={setCompactPage}
        size="sm"
      />
    );
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <Pagination
        totalPages={totalPages}
        page={fullPage}
        onPageChange={setFullPage}
        siblingCount={1}
      />

      <div className="flex items-center gap-2 text-xs">
        <span className="font-mono-num text-fg-secondary">
          第 {fullPage} / {totalPages} 页
        </span>
        <span className="text-line-strong" aria-hidden="true">
          |
        </span>
        <button
          type="button"
          onClick={() => {
            const nextTotal = totalPages === 12 ? 5 : 12;
            setTotalPages(nextTotal);
            setFullPage((p) => Math.min(p, nextTotal));
          }}
          className="ui-btn ui-btn-default px-3 py-1 text-[11px]"
        >
          <span>{totalPages === 12 ? "切换为 5 页" : "切换为 12 页"}</span>
        </button>
      </div>
    </div>
  );
}
