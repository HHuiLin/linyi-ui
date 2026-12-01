"use client";

import * as React from "react";
import { BarChart3, Bug, FileSearch, Languages, PenLine, Table2 } from "lucide-react";
import { PromptSuggestions, type PromptSuggestionGroup, type PromptSuggestionsProps } from "./component";

export interface PromptSuggestionsDemoProps {
  variant?: PromptSuggestionsProps["variant"];
  grouped?: boolean;
  compact?: boolean;
}

const GROUPS: PromptSuggestionGroup[] = [
  {
    label: "分析",
    items: [
      { id: "report", title: "总结本周数据", description: "按渠道对比访问与转化", icon: <BarChart3 className="size-3.5" />, prompt: "总结本周各渠道的访问量与转化率，并指出变化最大的两项。" },
      { id: "table", title: "整理成表格", description: "把下面的列表转为三列表格", icon: <Table2 className="size-3.5" /> },
    ],
  },
  {
    label: "写作",
    items: [
      { id: "polish", title: "润色这段说明", description: "保持原意，改成平实的中文", icon: <PenLine className="size-3.5" /> },
      { id: "translate", title: "翻译成英文", description: "保留术语原文", icon: <Languages className="size-3.5" /> },
    ],
  },
  {
    label: "开发",
    items: [
      { id: "bug", title: "排查报错", description: "根据堆栈定位原因", icon: <Bug className="size-3.5" /> },
      { id: "search", title: "查找相关组件", description: "在组件库里检索可复用的部分", icon: <FileSearch className="size-3.5" /> },
    ],
  },
];

export function PromptSuggestionsDemo({ variant = "card", grouped = true, compact = false }: PromptSuggestionsDemoProps) {
  const [value, setValue] = React.useState("");
  const flat = GROUPS.flatMap((g) => g.items);
  const data = grouped ? (compact ? GROUPS.slice(0, 2) : GROUPS) : compact ? flat.slice(0, 4) : flat;

  return (
    <div className="w-full max-w-[520px] space-y-3">
      <PromptSuggestions variant={variant} suggestions={data} onSelect={(prompt) => setValue(prompt)} />
      {!compact && (
        <textarea
          aria-label="输入框"
          rows={2}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="点击上面的指令回填到这里"
          className="block w-full resize-none rounded-control border border-line bg-surface px-3 py-2 text-xs text-fg outline-none placeholder:text-fg-muted focus-visible:border-accent"
        />
      )}
    </div>
  );
}
