"use client";

import { useRef, useState } from "react";
import { ToastStack, type ToastItem } from "./component";

const INITIAL_TOASTS: ToastItem[] = [
  { id: "t-1", title: "源码已复制到剪贴板", tone: "success", timestamp: "刚刚" },
  { id: "t-2", title: "已切换至暖曜石主题", tone: "accent", timestamp: "1m" },
  { id: "t-3", title: "存在未保存的参数变更", tone: "warning", timestamp: "3m" },
];

const EXTRA_EVENTS: Array<Omit<ToastItem, "id">> = [
  { title: "注册表索引已完成构建", tone: "success", timestamp: "刚刚" },
  { title: "边缘折射参数已同步", tone: "accent", timestamp: "刚刚" },
  { title: "检测到本地缓存即将过期", tone: "warning", timestamp: "刚刚" },
];

export interface ToastStackDemoProps {
  compact?: boolean;
}

export function ToastStackDemo({ compact = false }: ToastStackDemoProps) {
  const [items, setItems] = useState<ToastItem[]>(INITIAL_TOASTS);
  const counterRef = useRef(0);

  if (compact) {
    return (
      <ToastStack
        items={INITIAL_TOASTS}
        compact
      />
    );
  }

  const handleAdd = () => {
    const template = EXTRA_EVENTS[counterRef.current % EXTRA_EVENTS.length];
    counterRef.current += 1;
    const next: ToastItem = {
      ...template,
      id: `extra-${counterRef.current}`,
    };
    setItems((prev) => [next, ...prev].slice(0, 4));
  };

  const handleDismiss = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const handleReset = () => {
    setItems(INITIAL_TOASTS);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <ToastStack items={items} onDismiss={handleDismiss} />

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={handleAdd}
          className="ui-btn ui-btn-solid px-3.5 py-1.5 text-xs"
        >
          <span>新增通知</span>
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="ui-btn ui-btn-default px-3.5 py-1.5 text-xs"
        >
          <span>恢复默认</span>
        </button>
      </div>
    </div>
  );
}
