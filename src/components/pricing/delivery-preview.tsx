"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Terminal, Bot, FolderTree, ArrowUpRight } from "lucide-react";
import { EASE_OUT } from "@/lib/motion";
import { SpringTabs } from "@/components/ui/spring-tabs";
import { CopyButton } from "@/components/ui/copy-button";

type DeliveryMode = "cli" | "agent" | "source";

const DELIVERY_OPTIONS = [
  { id: "cli" as DeliveryMode, label: "CLI", icon: <Terminal className="w-3.5 h-3.5" /> },
  { id: "agent" as DeliveryMode, label: "AI 代理 / MCP", icon: <Bot className="w-3.5 h-3.5" /> },
  { id: "source" as DeliveryMode, label: "源码", icon: <FolderTree className="w-3.5 h-3.5" /> },
] as const;

const CONTENT: Record<
  DeliveryMode,
  {
    header: string;
    copyText: string;
    lines: { prompt?: string; text: string; muted?: boolean; accent?: boolean }[];
  }
> = {
  cli: {
    header: "CLI",
    copyText:
      "npx shadcn@latest add https://linyiui.cn/r/linyi-theme.json https://linyiui.cn/r/liquid-glass-lens.json",
    lines: [
      { prompt: "$", text: "npx shadcn@latest add https://linyiui.cn/r/linyi-theme.json" },
      { text: "写入 styles/linyi-theme.css（四套主题预设、三档密度与图表色板）", muted: true },
      { prompt: "$", text: "npx shadcn@latest add https://linyiui.cn/r/liquid-glass-lens.json" },
      { text: "写入 components/linyi/liquid-glass-lens.tsx", accent: true },
      { text: "自动补充 lib/cn.ts · lib/motion.ts · lib/sound.ts", muted: true },
    ],
  },
  agent: {
    header: "/llms-full.txt · MCP",
    copyText: "claude mcp add linyi-ui -- node /path/to/linyi-ui/packages/mcp/src/index.mjs",
    lines: [
      { prompt: "1.", text: "MCP search_components → 按场景与分类检索组件" },
      { prompt: "2.", text: "MCP get_component → 返回源码、属性契约与已校验最小示例", accent: true },
      { prompt: "3.", text: "GET /llms.txt · /llms-full.txt → 静态索引与全量接口表", muted: true },
      { prompt: "4.", text: "MCP list_presets / get_design_rules → 读取四套预设与规范", muted: true },
    ],
  },
  source: {
    header: "src/components/linyi/",
    copyText: "components/linyi/liquid-glass-lens.tsx",
    lines: [
      { text: "src/" },
      { text: "├── lib/cn.ts · lib/motion.ts · lib/sound.ts", muted: true },
      { text: "├── styles/linyi-theme.css", muted: true },
      { text: "└── components/linyi/" },
      { text: "    ├── liquid-glass-lens.tsx", accent: true },
      { text: "    ├── pricing-matrix.tsx", accent: true },
      { text: "    └── data-table.tsx", muted: true },
    ],
  },
};

export function DeliveryPreview() {
  const [mode, setMode] = useState<DeliveryMode>("cli");
  const current = CONTENT[mode];

  return (
    <div className="specimen-panel p-3 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SpringTabs
          layoutId="pricing-delivery-tabs"
          ariaLabel="源码交付方式"
          size="sm"
          options={DELIVERY_OPTIONS}
          value={mode}
          onChange={setMode}
        />

        <Link
          href="/components/motion/liquid-glass-lens"
          className="inline-flex items-center gap-1 font-mono-num text-[11px] hover:underline"
          style={{ color: "var(--fg-secondary)" }}
        >
          <span>示例</span>
          <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
        </Link>
      </div>

      <div
        data-theme="obsidian"
        className="rounded-well overflow-hidden"
        style={{
          background: "#141412",
          color: "#F3F1EC",
          border: "1px solid rgba(255,252,245,0.10)",
        }}
      >
        <div
          className="px-3.5 py-2 flex items-center justify-between gap-2"
          style={{
            borderBottom: "1px solid rgba(255,252,245,0.08)",
            background: "rgba(255,255,255,0.025)",
          }}
        >
          <span className="font-mono-num text-[11px] opacity-65">{current.header}</span>
          <CopyButton
            text={current.copyText}
            label="复制"
            toastMessage="已复制"
            variant="clear"
            className="min-h-[26px] px-2.5 text-[11px]"
          />
        </div>

        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={EASE_OUT}
          className="p-4 space-y-2 font-mono-num text-xs min-h-[168px]"
        >
          {current.lines.map((line, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2 leading-relaxed"
              style={{
                color: line.accent
                  ? "var(--accent)"
                  : line.muted
                  ? "rgba(243,239,230,0.58)"
                  : "#F3EFE6",
              }}
            >
              {line.prompt && (
                <span className="opacity-45 select-none flex-shrink-0">{line.prompt}</span>
              )}
              <span className="break-all">{line.text}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
