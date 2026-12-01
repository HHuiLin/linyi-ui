"use client";

import * as React from "react";
import { Bell, CheckCircle2, MessageCircle } from "lucide-react";
import { PullToRefresh } from "./component";

const INITIAL = [
  { id: "review", title: "动效复核通过", detail: "滚轮和折叠的键盘路径都已走通。", time: "4 分钟" },
  { id: "note", title: "补了一条组件说明", detail: "摘要改成写状态怎么变。", time: "18 分钟" },
  { id: "check", title: "清单校验通过", detail: "三件套和预览都已接上。", time: "31 分钟" },
  { id: "preview", title: "预览已更新", detail: "这一版可以在目录里打开。", time: "1 小时" },
];

export interface PullToRefreshDemoProps {
  threshold?: number;
  compact?: boolean;
}

export function PullToRefreshDemo({ threshold = 76, compact = false }: PullToRefreshDemoProps) {
  const [items, setItems] = React.useState(INITIAL.slice(0, compact ? 3 : 4));
  const timer = React.useRef<number | null>(null);

  React.useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    []
  );

  return (
    <PullToRefresh
      ariaLabel="近期更新"
      threshold={threshold}
      className={compact ? "h-52 rounded-control border border-line" : "h-80 w-full max-w-sm rounded-well border border-line"}
      onRefresh={() =>
        new Promise<void>((resolve) => {
          timer.current = window.setTimeout(() => {
            setItems((current) => [
              {
                id: `fresh-${Date.now()}`,
                title: "列表已更新",
                detail: "刚拉下来的一条记录。",
                time: "刚刚",
              },
              ...current,
            ]);
            resolve();
          }, 700);
        })
      }
    >
      <ul className="divide-y divide-line px-1 pb-2">
        {items.map((item) => (
          <li key={item.id} className="flex gap-3 px-3 py-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-full border border-line text-fg-muted">
              {item.time === "刚刚" ? (
                <Bell className="size-3.5" aria-hidden="true" />
              ) : item.id === "check" ? (
                <CheckCircle2 className="size-3.5" aria-hidden="true" />
              ) : (
                <MessageCircle className="size-3.5" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-3">
                <p className="truncate text-sm text-fg">{item.title}</p>
                <span className="shrink-0 font-mono-num text-[11px] text-fg-muted">{item.time}</span>
              </div>
              {compact ? null : <p className="mt-0.5 text-xs leading-relaxed text-fg-muted">{item.detail}</p>}
            </div>
          </li>
        ))}
      </ul>
    </PullToRefresh>
  );
}
