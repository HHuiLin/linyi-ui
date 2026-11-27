"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { AgentTodoList, type AgentTodoItem } from "./component";

export interface TodoListDemoProps {
  compact?: boolean;
}

const COMPACT_ITEMS: AgentTodoItem[] = [
  { id: "1", label: "读取设计规范", status: "done" },
  { id: "2", label: "生成折射组件", status: "in_progress" },
  { id: "3", label: "校验构建结果", status: "pending" },
];

const INITIAL_FULL_ITEMS: AgentTodoItem[] = [
  { id: "1", label: "读取设计令牌与主题变量", detail: "globals.css · paper & obsidian", status: "done" },
  { id: "2", label: "生成独立注册表组件", detail: "src/registry/agents/*", status: "done" },
  { id: "3", label: "接入双模式交互演示", detail: "compact + full stage", status: "in_progress" },
  { id: "4", label: "运行类型检查与状态验收", detail: "tsc --noEmit", status: "pending" },
];

export function TodoListDemo({ compact = false }: TodoListDemoProps) {
  const [items, setItems] = useState<AgentTodoItem[]>(INITIAL_FULL_ITEMS);

  if (compact) {
    return (
      <div className="w-full max-w-[244px]">
        <AgentTodoList defaultItems={COMPACT_ITEMS} compact />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[430px] space-y-2.5">
      <AgentTodoList items={items} onItemsChange={setItems} title="代理执行计划" />
      <div className="flex items-center justify-between px-1">
        <span className="text-[11px] text-fg-muted">点击任意步骤可切换完成状态</span>
        <button
          type="button"
          onClick={() => setItems(INITIAL_FULL_ITEMS)}
          className="inline-flex items-center gap-1 h-7 px-2.5 rounded-pill bg-well hover:bg-well/80 border border-line text-[11px] text-fg-secondary hover:text-fg cursor-pointer transition-colors"
        >
          <RotateCcw className="w-3 h-3" aria-hidden="true" />
          <span>重置</span>
        </button>
      </div>
    </div>
  );
}
