"use client";

import * as React from "react";
import { Terminal, Sparkles, ShieldCheck } from "lucide-react";
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from "./component";

export interface TooltipDemoProps {
  side?: "top" | "bottom" | "left" | "right";
  compact?: boolean;
}

export function TooltipDemo({ side = "top", compact = false }: TooltipDemoProps) {
  if (compact) {
    return (
      <TooltipProvider delay={120}>
        <Tooltip>
          <TooltipTrigger className="ui-btn ui-btn-default h-8 px-3.5 text-xs">
            <span>悬停查看提示</span>
          </TooltipTrigger>
          <TooltipContent side={side}>
            <span>快捷键 ⌘K 打开全局检索</span>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <TooltipProvider delay={120}>
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Tooltip>
          <TooltipTrigger className="ui-btn ui-btn-default h-9 px-3.5 text-xs">
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>CLI 安装</span>
          </TooltipTrigger>
          <TooltipContent side={side}>
            <span className="font-mono-num">npx shadcn@latest add @linyi-ui/tooltip</span>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger className="ui-btn ui-btn-default h-9 px-3.5 text-xs">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>AI 索引</span>
          </TooltipTrigger>
          <TooltipContent side={side}>
            <span>支持 /llms.txt 与 registry.json 自动读取</span>
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger className="ui-btn ui-btn-solid h-9 px-3.5 text-xs">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>MIT 许可</span>
          </TooltipTrigger>
          <TooltipContent side={side}>
            <span>基础交互原语免费用于个人与商业项目</span>
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
