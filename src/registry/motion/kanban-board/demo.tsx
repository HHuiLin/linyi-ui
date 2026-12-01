"use client";

import * as React from "react";
import { KanbanBoard, type KanbanColumn } from "./component";

export interface KanbanBoardDemoProps {
  columnWidth?: number;
  compact?: boolean;
}

interface Task {
  id: string;
  title: string;
  tag: string;
  owner: string;
}

const INITIAL: KanbanColumn<Task>[] = [
  {
    id: "todo",
    title: "待处理",
    cards: [
      { id: "t1", title: "补齐抽屉的安全区留白", tag: "组件", owner: "陈" },
      { id: "t2", title: "整理 MCP 场景同义词", tag: "代理", owner: "周" },
    ],
  },
  {
    id: "doing",
    title: "进行中",
    cards: [{ id: "t3", title: "漏斗图悬停提示", tag: "图表", owner: "林" }],
  },
  {
    id: "done",
    title: "已完成",
    cards: [{ id: "t4", title: "浅色与深色对比度复核", tag: "主题", owner: "何" }],
  },
];

export function KanbanBoardDemo({ columnWidth = 220, compact = false }: KanbanBoardDemoProps) {
  const [columns, setColumns] = React.useState(INITIAL);

  return (
    <div className="w-full space-y-2">
      <KanbanBoard
        aria-label="迭代看板"
        columns={compact ? columns.slice(0, 2) : columns}
        onMove={(_, next) => setColumns((prev) => (compact ? [...next, ...prev.slice(2)] : next))}
        getCardId={(t) => t.id}
        getCardLabel={(t) => t.title}
        columnWidth={columnWidth}
        renderCard={(t) => (
          <div className="space-y-2 px-3 pt-2.5">
            <p className="text-xs leading-snug text-fg">{t.title}</p>
            <div className="flex items-center justify-between">
              <span className="rounded-pill border border-line px-1.5 text-[10px] text-fg-muted">{t.tag}</span>
              <span aria-hidden="true" className="inline-flex size-5 items-center justify-center rounded-pill bg-well text-[10px] text-fg-secondary">
                {t.owner}
              </span>
            </div>
          </div>
        )}
      />
      {!compact && <p className="text-center text-[11px] text-fg-muted">拖动卡片换列；键盘聚焦卡片后按 Alt 加方向键移动。</p>}
    </div>
  );
}
