"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCw } from "lucide-react";
import { AgentActivity, type AgentActivityStep } from "./component";

export interface AgentActivityDemoProps {
  compact?: boolean;
}

const COMPACT_STEPS: AgentActivityStep[] = [
  { id: "1", kind: "read", title: "读取 catalog.ts", status: "done", duration: "14ms" },
  { id: "2", kind: "search", title: "检索设计令牌", status: "done", duration: "22ms" },
  { id: "3", kind: "verify", title: "校验 TypeScript", status: "running", duration: "..." },
];

const BASE_FULL_STEPS: Omit<AgentActivityStep, "status">[] = [
  {
    id: "read",
    kind: "read",
    title: "读取组件目录与规范",
    duration: "14ms",
    target: "src/registry/types.ts",
    detail: "确认 RegistryMeta 字段定义与参数配置协议。",
  },
  {
    id: "search",
    kind: "search",
    title: "检索现有令牌与动效曲线",
    duration: "26ms",
    target: "src/app/globals.css · src/lib/motion.ts",
    detail: "匹配 24 组语义颜色变量与 SPRING_SNAPPY 弹簧配置。",
  },
  {
    id: "edit",
    kind: "edit",
    title: "写入 12 组 AI 代理组件源码",
    duration: "84ms",
    target: "src/registry/agents/*/component.tsx",
    detail: "完成独立组件实现与双模式演示封装。",
  },
  {
    id: "verify",
    kind: "verify",
    title: "执行类型检查与静态路由校验",
    duration: "192ms",
    target: "tsc --noEmit",
    detail: "全部组件通过严格类型校验，无站点耦合导入。",
  },
];

function buildSteps(activeIndex: number): AgentActivityStep[] {
  return BASE_FULL_STEPS.map((step, idx) => ({
    ...step,
    status: idx < activeIndex ? "done" : idx === activeIndex ? "running" : "pending",
    duration: idx < activeIndex ? step.duration : idx === activeIndex ? "运行中" : "等待",
  }));
}

export function AgentActivityDemo({ compact = false }: AgentActivityDemoProps) {
  const [cursor, setCursor] = useState(BASE_FULL_STEPS.length);
  const timerRef = useRef<number | null>(null);

  const clearReplay = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => clearReplay, []);

  const replay = () => {
    clearReplay();
    setCursor(0);
    let idx = 0;
    timerRef.current = window.setInterval(() => {
      idx += 1;
      setCursor(idx);
      if (idx >= BASE_FULL_STEPS.length) {
        clearReplay();
      }
    }, 650);
  };

  if (compact) {
    return (
      <div className="w-full max-w-[244px]">
        <AgentActivity steps={COMPACT_STEPS} compact />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[440px] space-y-3">
      <AgentActivity steps={buildSteps(cursor)} defaultExpandedId="edit" />
      <div className="flex items-center justify-between px-1">
        <span className="text-[11px] text-fg-muted">点击步骤展开执行详情</span>
        <button
          type="button"
          onClick={replay}
          className="inline-flex items-center gap-1 h-7 px-2.5 rounded-pill bg-well hover:bg-well/80 border border-line text-[11px] text-fg-secondary hover:text-fg cursor-pointer transition-colors"
        >
          <RotateCw className="w-3 h-3" aria-hidden="true" />
          <span>重放流程</span>
        </button>
      </div>
    </div>
  );
}
