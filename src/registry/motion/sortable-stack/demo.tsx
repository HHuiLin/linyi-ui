"use client";

import {
  SortableStack,
  SortableStackGroup,
  SortableStackHandle,
  SortableStackItem,
  SortableStackItemContent,
  SortableStackUndo,
} from "./component";

const TASKS = [
  { id: "source", title: "核对参照源码", detail: "先看组合和手势，再写自己的结构" },
  { id: "state", title: "补状态表达", detail: "对勾画出，进入错误时轻晃一次" },
  { id: "group", title: "补组合原语", detail: "按钮组、输入组和列表行可以套在一起" },
  { id: "gesture", title: "补手势和变形", detail: "滚轮、排序、下拉刷新和弹性折叠" },
];

export interface SortableStackDemoProps {
  compact?: boolean;
}

export function SortableStackDemo({ compact = false }: SortableStackDemoProps) {
  const tasks = compact ? TASKS.slice(0, 3) : TASKS;

  return (
    <SortableStack
      className="w-full max-w-sm"
      defaultItems={tasks}
      label="制作顺序"
      getItemLabel={(item) => item.title}
    >
      {(items) => (
        <>
          <SortableStackGroup>
            {items.map((item, index) => (
              <SortableStackItem key={item.id} id={item.id}>
                <SortableStackHandle />
                <SortableStackItemContent>
                  <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-fg">{item.title}</p>
                      {compact ? null : <p className="mt-0.5 truncate text-xs text-fg-muted">{item.detail}</p>}
                    </div>
                    <span className="font-mono-num text-[11px] text-fg-muted">{String(index + 1).padStart(2, "0")}</span>
                  </div>
                </SortableStackItemContent>
              </SortableStackItem>
            ))}
          </SortableStackGroup>
          <SortableStackUndo />
        </>
      )}
    </SortableStack>
  );
}
