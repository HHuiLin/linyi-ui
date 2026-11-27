"use client";

import { ScrollArea, type ScrollAreaProps } from "./component";

export interface ScrollAreaDemoProps {
  variant?: ScrollAreaProps["variant"];
  orientation?: "vertical" | "horizontal";
  compact?: boolean;
}

const LOG_ENTRIES = [
  { version: "U.01", label: "Button 按钮原语", time: "已就绪" },
  { version: "U.02", label: "Input 输入框", time: "已就绪" },
  { version: "U.11", label: "Checkbox 复选框", time: "新增" },
  { version: "U.12", label: "RadioGroup 单选组", time: "新增" },
  { version: "U.13", label: "Textarea 多行文本域", time: "新增" },
  { version: "U.14", label: "Field / Form 表单字段", time: "新增" },
  { version: "U.15", label: "NumberField 数字步进器", time: "新增" },
  { version: "U.16", label: "Popover 气泡浮层", time: "新增" },
  { version: "U.19", label: "Sheet 抽屉面板", time: "新增" },
  { version: "U.23", label: "ScrollArea 滚动容器", time: "新增" },
];

export function ScrollAreaDemo({
  variant = "surface",
  orientation = "vertical",
  compact = false,
}: ScrollAreaDemoProps) {
  if (orientation === "horizontal") {
    return (
      <ScrollArea
        variant={variant}
        orientation="horizontal"
        className={compact ? "w-full max-w-[230px]" : "w-full max-w-md"}
      >
        <div className="flex items-center gap-2.5 p-3">
          {LOG_ENTRIES.map((entry) => (
            <div
              key={entry.version}
              className="w-36 shrink-0 rounded-control border border-line bg-well/70 p-2.5 space-y-1"
            >
              <span className="font-mono-num text-[10px] text-fg-muted">
                {entry.version}
              </span>
              <p className="text-xs font-medium text-fg truncate">{entry.label}</p>
            </div>
          ))}
        </div>
      </ScrollArea>
    );
  }

  return (
    <ScrollArea
      variant={variant}
      orientation="vertical"
      className={compact ? "h-28 w-full max-w-[230px]" : "h-48 w-full max-w-sm"}
    >
      <div className="divide-y divide-line px-3.5 py-1">
        {LOG_ENTRIES.map((entry) => (
          <div
            key={entry.version}
            className="flex items-center justify-between gap-2 py-2 text-xs"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono-num text-[10px] text-fg-muted">
                {entry.version}
              </span>
              <span className="truncate text-fg">{entry.label}</span>
            </div>
            <span className="shrink-0 font-mono-num text-[10px] text-fg-secondary">
              {entry.time}
            </span>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}
