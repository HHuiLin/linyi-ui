"use client";

import * as React from "react";
import { CheckCircle2, GitPullRequest, MessageSquare, Pause, Play, Rocket, Trash2 } from "lucide-react";
import { AnimatedList, useAnimatedListStepper } from "./component";

export interface AnimatedListDemoProps {
  interval?: number;
  compact?: boolean;
}

const EVENTS = [
  { icon: GitPullRequest, title: "林知夏 提交了合并请求", meta: "drawer 手势回弹" },
  { icon: CheckCircle2, title: "测试全部通过", meta: "399 条用例" },
  { icon: MessageSquare, title: "周砚 评论了任务", meta: "MCP 返回字段确认" },
  { icon: Rocket, title: "预览环境已部署", meta: "staging · 2 分钟前" },
];

export function AnimatedListDemo({ interval = 1600, compact = false }: AnimatedListDemoProps) {
  const [paused, setPaused] = React.useState(false);
  const { items, push, clear } = useAnimatedListStepper(EVENTS, { interval, paused, maxItems: compact ? 3 : 5 });

  React.useEffect(() => {
    push();
    // 首次挂载先放一条，避免空白
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="w-full max-w-[340px] space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-fg">动态</span>
        <div className="flex gap-1">
          <button
            type="button"
            aria-label={paused ? "继续" : "暂停"}
            onClick={() => setPaused((p) => !p)}
            className="ui-btn ui-btn-default size-7 rounded-[8px]"
          >
            {paused ? <Play className="size-3.5" aria-hidden="true" /> : <Pause className="size-3.5" aria-hidden="true" />}
          </button>
          <button type="button" aria-label="清空" onClick={clear} className="ui-btn ui-btn-default size-7 rounded-[8px]">
            <Trash2 className="size-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className={compact ? "h-44 overflow-hidden" : "h-[280px] overflow-hidden"}>
        <AnimatedList
          items={items}
          getKey={(e) => e.key}
          renderItem={({ item }) => {
            const Icon = item.icon;
            return (
              <div className="flex items-center gap-3 rounded-well border border-line bg-surface px-3 py-2.5">
                <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-[8px] bg-well text-fg-secondary">
                  <Icon className="size-3.5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-xs text-fg">{item.title}</span>
                  <span className="block truncate text-[11px] text-fg-muted">{item.meta}</span>
                </span>
              </div>
            );
          }}
        />
        {items.length === 0 && <p className="pt-6 text-center text-[11px] text-fg-muted">队列已清空</p>}
      </div>
    </div>
  );
}
