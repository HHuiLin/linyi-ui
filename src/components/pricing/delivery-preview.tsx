"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { Terminal, Bot, FolderTree, ArrowUpRight } from "lucide-react";
import { EASE_OUT } from "@/lib/motion";
import { SpringTabs } from "@/components/ui/spring-tabs";
import { CopyButton } from "@/components/ui/copy-button";

type DeliveryMode = "cli" | "agent" | "source";

const DELIVERY_OPTIONS = [
  { id: "cli" as DeliveryMode, label: "CLI", icon: <Terminal className="w-3.5 h-3.5" /> },
  { id: "agent" as DeliveryMode, label: "AI 代理", icon: <Bot className="w-3.5 h-3.5" /> },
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
    copyText: "npx shadcn@latest add @linyi-ui/linyi-theme @linyi-ui/liquid-glass-lens",
    lines: [
      { prompt: "$", text: "npx shadcn@latest add @linyi-ui/linyi-theme @linyi-ui/liquid-glass-lens" },
      { text: "读取 /r/linyi-theme.json · /r/liquid-glass-lens.json", muted: true },
      { text: "写入 styles/linyi-theme.css（双主题与液态玻璃样式）", muted: true },
      { text: "写入 components/linyi/liquid-glass-lens.tsx", accent: true },
      { text: "写入 lib/cn.ts · lib/motion.ts", muted: true },
    ],
  },
  agent: {
    header: "/llms.txt",
    copyText: "读取 /llms.txt 索引并参照 /r/pricing-matrix.json 输出定价区块",
    lines: [
      { prompt: "1.", text: "GET /llms.txt → 读取组件清单与规范" },
      { prompt: "2.", text: "GET /r/registry.json → 匹配组件与依赖", muted: true },
      { prompt: "3.", text: "GET /r/pricing-matrix.json → 读取源码", accent: true },
      { prompt: "4.", text: "输出至本地目录，保留完整类型定义", muted: true },
    ],
  },
  source: {
    header: "src/components/linyi/",
    copyText: "components/linyi/liquid-glass-lens.tsx",
    lines: [
      { text: "src/" },
      { text: "├── lib/cn.ts", muted: true },
      { text: "├── lib/motion.ts", muted: true },
      { text: "└── components/linyi/" },
      { text: "    ├── liquid-glass-lens.tsx", accent: true },
      { text: "    ├── pricing-matrix.tsx", accent: true },
      { text: "    └── select.tsx", muted: true },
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

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={EASE_OUT}
            className="p-4 space-y-2 font-mono-num text-xs min-h-[168px]"
          >
            {current.lines.map((line, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 leading-relaxed"
                style={{
                  color: line.accent
                    ? "#DA523B"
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
        </AnimatePresence>
      </div>
    </div>
  );
}
