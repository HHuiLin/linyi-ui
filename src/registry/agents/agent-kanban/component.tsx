"use client";

import * as React from "react";
import { ArrowRight, CheckCircle2, Clock, PlayCircle } from "lucide-react";
import { cn } from "@/lib/cn";

export type KanbanStatus = "queued" | "running" | "done";

export interface AgentTaskItem {
  id: string;
  title: string;
  agent: string;
  status: KanbanStatus;
}

const INITIAL_TASKS: AgentTaskItem[] = [
  { id: "t1", title: "生成 Select 无障碍原语", agent: "UI 代理", status: "done" },
  { id: "t2", title: "重建 Registry JSON 索引", agent: "构建代理", status: "running" },
  { id: "t3", title: "核验双主题对比度与键盘焦点", agent: "测试代理", status: "queued" },
  { id: "t4", title: "更新 /llms.txt 文档路由", agent: "文档代理", status: "queued" },
];

const COLUMNS: { id: KanbanStatus; label: string; icon: typeof Clock }[] = [
  { id: "queued", label: "待执行", icon: Clock },
  { id: "running", label: "执行中", icon: PlayCircle },
  { id: "done", label: "已完成", icon: CheckCircle2 },
];

export interface AgentKanbanProps {
  tasks?: AgentTaskItem[];
  defaultTasks?: AgentTaskItem[];
  onTasksChange?: (tasks: AgentTaskItem[]) => void;
  onTaskAdvance?: (task: AgentTaskItem, nextStatus: KanbanStatus) => void;
  compact?: boolean;
  className?: string;
}

export function AgentKanban({
  tasks: controlledTasks,
  defaultTasks = INITIAL_TASKS,
  onTasksChange,
  onTaskAdvance,
  compact = false,
  className,
}: AgentKanbanProps) {
  const [internalTasks, setInternalTasks] = React.useState<AgentTaskItem[]>(defaultTasks);
  const tasks = controlledTasks ?? internalTasks;

  const advanceTask = (id: string) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;
    const nextStatus: KanbanStatus =
      target.status === "queued" ? "running" : target.status === "running" ? "done" : "queued";
    const nextTasks = tasks.map((task) =>
      task.id === id ? { ...task, status: nextStatus } : task
    );
    if (controlledTasks === undefined) setInternalTasks(nextTasks);
    onTaskAdvance?.(target, nextStatus);
    onTasksChange?.(nextTasks);
  };

  if (compact) {
    return (
      <div className={cn("w-full max-w-[260px] grid grid-cols-3 gap-1.5", className)}>
        {COLUMNS.map((col) => {
          const count = tasks.filter((t) => t.status === col.id).length;
          return (
            <div key={col.id} className="rounded-[10px] border border-line bg-surface p-2 space-y-1">
              <div className="text-[9px] text-fg-muted">{col.label}</div>
              <div className="font-mono-num text-sm font-semibold text-fg">{count}</div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className={cn("w-full max-w-2xl grid grid-cols-1 sm:grid-cols-3 gap-3", className)}>
      {COLUMNS.map((col) => {
        const Icon = col.icon;
        const items = tasks.filter((t) => t.status === col.id);
        return (
          <div
            key={col.id}
            className="rounded-panel border border-line bg-surface p-3 space-y-2.5 flex flex-col"
          >
            <div className="flex items-center justify-between px-1 pb-2 border-b border-line text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-fg">
                <Icon
                  className={cn(
                    "h-3.5 w-3.5",
                    col.id === "done"
                      ? "text-success"
                      : col.id === "running"
                      ? "text-accent"
                      : "text-fg-muted"
                  )}
                  aria-hidden="true"
                />
                <span>{col.label}</span>
              </span>
              <span className="font-mono-num text-[11px] text-fg-muted">{items.length}</span>
            </div>

            <div className="space-y-2 flex-1">
              {items.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  onClick={() => advanceTask(task.id)}
                  aria-label={`${task.title}（${col.label}），点击流转下一状态`}
                  className="w-full rounded-[10px] border border-line-well bg-surface-2 p-2.5 text-left space-y-2 cursor-pointer transition-colors hover:border-line-strong group"
                >
                  <div className="text-xs font-medium text-fg leading-snug">{task.title}</div>
                  <div className="flex items-center justify-between text-[10px] text-fg-muted">
                    <span>{task.agent}</span>
                    <ArrowRight
                      className="h-3 w-3 opacity-40 group-hover:opacity-100 transition-opacity"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
