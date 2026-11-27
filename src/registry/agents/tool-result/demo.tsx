"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { ToolResult, type ToolResultStatus } from "./component";

export interface ToolResultDemoProps {
  compact?: boolean;
}

const SAMPLES: Record<
  ToolResultStatus,
  { tool: string; duration: string; input: Record<string, unknown>; output: string }
> = {
  idle: {
    tool: "list_files",
    duration: "待执行",
    input: { dir: "src/registry/agents" },
    output: "等待工具调度队列触发...",
  },
  success: {
    tool: "read_file",
    duration: "18ms",
    input: { path: "src/app/globals.css", startLine: 1, endLine: 240 },
    output: "已读取 globals.css（240 行，包含 paper 与 obsidian 两套语义令牌）",
  },
  running: {
    tool: "search_workspace",
    duration: "进行中",
    input: { query: "SPRING_SNAPPY", include: "src/registry/**" },
    output: "正在索引组件目录中的动效配置...",
  },
  error: {
    tool: "run_command",
    duration: "412ms",
    input: { command: "tsc --noEmit", cwd: "/workspace/linyi-ui" },
    output: "退出码 2：src/registry/demo.tsx(14,7) 缺少必填属性 filePath",
  },
};

export function ToolResultDemo({ compact = false }: ToolResultDemoProps) {
  const [status, setStatus] = useState<ToolResultStatus>("success");

  if (compact) {
    return (
      <div className="w-full max-w-[244px]">
        <ToolResult
          tool="read_file"
          status="success"
          duration="18ms"
          output="已读取 globals.css (240 行)"
          compact
        />
      </div>
    );
  }

  const sample = SAMPLES[status];

  return (
    <div className="w-full max-w-[440px] space-y-3">
      <div className="inline-flex items-center gap-1 p-1 rounded-pill bg-well border border-line-well">
        {(
          [
            { id: "success", label: "成功" },
            { id: "running", label: "执行中" },
            { id: "error", label: "异常" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setStatus(item.id)}
            className={cn(
              "px-3 h-7 rounded-pill text-xs transition-colors cursor-pointer",
              status === item.id
                ? "bg-surface text-fg border border-line shadow-panel font-medium"
                : "text-fg-secondary hover:text-fg border border-transparent"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <ToolResult
        tool={sample.tool}
        status={status}
        duration={sample.duration}
        input={sample.input}
        output={sample.output}
      />
    </div>
  );
}
