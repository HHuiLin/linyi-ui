"use client";

import * as React from "react";
import { Layers, Terminal, Cpu, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/cn";

export interface FeatureBentoProps {
  compact?: boolean;
  className?: string;
}

export function FeatureBento({ compact = false, className }: FeatureBentoProps) {
  const [darkToken, setDarkToken] = React.useState(false);

  if (compact) {
    return (
      <div className={cn("w-full max-w-[260px] grid grid-cols-3 gap-1.5", className)}>
        <div className="col-span-2 rounded-[10px] border border-line bg-surface p-2 space-y-1">
          <div className="text-[9px] font-semibold text-fg">Base UI 原语</div>
          <div className="h-1.5 w-2/3 rounded-full bg-well" />
        </div>
        <div className="rounded-[10px] bg-inverse text-fg-inverse p-2 flex flex-col justify-between">
          <span className="font-mono-num text-[10px] text-accent">60fps</span>
          <span className="text-[8px] opacity-70">弹簧</span>
        </div>
        <div className="rounded-[10px] border border-line bg-surface p-2 text-[9px] text-fg-secondary">
          CLI
        </div>
        <div className="col-span-2 rounded-[10px] border border-line bg-surface p-2 flex items-center justify-between text-[9px]">
          <span className="text-fg-secondary">双主题变量</span>
          <span className="h-2 w-2 rounded-full bg-accent" />
        </div>
      </div>
    );
  }

  return (
    <div className={cn("w-full max-w-3xl grid grid-cols-1 md:grid-cols-12 gap-3", className)}>
      {/* Cell 1: Wide */}
      <div className="md:col-span-7 rounded-panel border border-line bg-surface p-5 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-fg">shadcn CLI 源码同步</span>
          <Terminal className="h-4 w-4 text-fg-muted" />
        </div>
        <div
          className="rounded-well p-3 font-mono-num text-[11px]"
          style={{ background: "var(--code-surface-bg)", color: "var(--code-surface-fg)" }}
        >
          <span className="opacity-50">$ </span>npx shadcn@latest add @linyi-ui/feature-bento
        </div>
      </div>

      {/* Cell 2: Interactive Theme Token Toggle */}
      <div className="md:col-span-5 rounded-panel border border-line bg-surface p-5 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-fg">双主题语义变量</span>
          <button
            type="button"
            aria-pressed={darkToken}
            aria-label={darkToken ? "切换为浅色语义令牌" : "切换为深色语义令牌"}
            onClick={() => setDarkToken((v) => !v)}
            className="ui-btn ui-btn-default h-7 px-2.5 text-[10px]"
          >
            <span>{darkToken ? "切浅色" : "切深色"}</span>
          </button>
        </div>
        <div
          data-theme={darkToken ? "obsidian" : "paper"}
          className="rounded-well border border-line bg-canvas text-fg p-3.5 transition-colors flex items-center justify-between font-mono-num text-xs"
        >
          <span>{darkToken ? "data-theme=\"obsidian\"" : "data-theme=\"paper\""}</span>
          <span className="h-3 w-3 rounded-full bg-accent" />
        </div>
      </div>

      {/* Cell 3 */}
      <div className="md:col-span-4 rounded-panel border border-line bg-surface p-5 space-y-2.5">
        <Layers className="h-4 w-4 text-accent" />
        <div className="text-xs font-semibold text-fg">Base UI 无样式底座</div>
        <div className="text-[11px] leading-relaxed text-fg-secondary">
          键盘焦点、Portal 定位与 ARIA 语义内置于原语层。
        </div>
      </div>

      {/* Cell 4 */}
      <div className="md:col-span-4 rounded-panel border border-line bg-surface p-5 space-y-2.5">
        <Cpu className="h-4 w-4 text-fg-muted" />
        <div className="text-xs font-semibold text-fg">统一弹簧曲线</div>
        <div className="text-[11px] leading-relaxed text-fg-secondary">
          共享刚度与阻尼配置，自动适配减弱动效设置。
        </div>
      </div>

      {/* Cell 5 */}
      <div className="md:col-span-4 rounded-panel border border-line bg-surface p-5 space-y-2.5">
        <ShieldCheck className="h-4 w-4 text-success" />
        <div className="text-xs font-semibold text-fg">完整 TypeScript 类型</div>
        <div className="text-[11px] leading-relaxed text-fg-secondary">
          源码直接写入仓库，参与本地类型校验与打包优化。
        </div>
      </div>
    </div>
  );
}
