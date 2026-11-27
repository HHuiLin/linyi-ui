"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Layers, Sparkles, Terminal, ShieldCheck, Cpu, Palette, Code2, Bot } from "lucide-react";
import { EASE_OUT } from "@/lib/motion";

const PILLARS = [
  {
    title: "Base UI 无样式原语",
    desc: "基于 @base-ui/react 构建基础交互、焦点管理、Portal 定位与 ARIA 语义。",
    icon: Layers,
  },
  {
    title: "光学 CSS 与 WebGL 折射",
    desc: "常规控件使用 5 层光学 CSS；折射透镜使用 WebGL 1 着色器，跨浏览器表现一致。",
    icon: Sparkles,
  },
  {
    title: "shadcn Registry 源码交付",
    desc: "通过单条 CLI 命令将组件 TSX 源码与工具函数写入本地仓库，无黑盒封装。",
    icon: Terminal,
  },
  {
    title: "一次买断与商业授权",
    desc: "不按月续费锁定，支持个人产品、内部系统与客户项目的商业使用。",
    icon: ShieldCheck,
  },
] as const;

export function TechnicalPillars() {
  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-semibold tracking-tight">技术规格</h2>

      <div
        className="grid grid-cols-1 md:grid-cols-2 rounded-panel overflow-hidden border border-line"
        style={{ background: "var(--bg-surface)" }}
      >
        {PILLARS.map((item, idx) => {
          const Icon = item.icon;
          const isLeft = idx % 2 === 0;
          const isTop = idx < 2;
          return (
            <div
              key={item.title}
              className={`p-6 space-y-2.5 border-line ${
                isLeft ? "md:border-r" : ""
              } ${isTop ? "border-b" : ""} ${idx === 2 ? "border-b md:border-b-0" : ""}`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold tracking-tight">{item.title}</h3>
                <Icon className="w-4 h-4 text-fg-muted flex-shrink-0" aria-hidden="true" />
              </div>
              <p className="text-xs leading-relaxed text-fg-secondary">{item.desc}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

interface ValuePropItem {
  id: string;
  label: string;
  icon: typeof Terminal;
  specimenTitle: string;
  specimenCode: string;
  bullets: string[];
}

const VALUE_PROPS: readonly ValuePropItem[] = [
  {
    id: "registry",
    label: "CLI 与私有 Registry",
    icon: Terminal,
    specimenTitle: "components.json",
    specimenCode: `{
  "registries": {
    "@linyi-ui": {
      "url": "https://linyi-ui.dev/r/{name}.json",
      "headers": {
        "Authorization": "Bearer \${LINYI_PRO_TOKEN}"
      }
    }
  }
}`,
    bullets: ["自动转换导入路径", "支持 bun / npm / pnpm / yarn", "提供原始 JSON 校验"],
  },
  {
    id: "ownership",
    label: "源码直接写入仓库",
    icon: Code2,
    specimenTitle: "components/linyi/button.tsx",
    specimenCode: `export const buttonVariants = cva(
  "inline-flex items-center justify-center font-medium",
  {
    variants: {
      variant: {
        accent: "lg-btn lg-accent",
        clear: "lg-btn lg-clear",
        surface: "bg-surface border border-line-strong",
      },
    },
  }
);`,
    bullets: ["无全局状态耦合", "完整 TypeScript 类型", "兼容 React 19 与 Next.js"],
  },
  {
    id: "motion",
    label: "物理弹簧参数",
    icon: Cpu,
    specimenTitle: "src/lib/motion.ts",
    specimenCode: `export const SPRING_SNAPPY = {
  type: "spring",
  stiffness: 460,
  damping: 34,
  mass: 0.72,
};

export const EASE_OUT = {
  duration: 0.22,
  ease: [0.22, 1, 0.36, 1],
};`,
    bullets: ["统一刚度与阻尼配置", "仅驱动 transform / opacity", "支持 Reduced Motion"],
  },
  {
    id: "tokens",
    label: "双主题与同心变量",
    icon: Palette,
    specimenTitle: "globals.css",
    specimenCode: `@theme inline {
  --color-canvas: var(--bg-canvas);
  --color-surface: var(--bg-surface);
  --color-well: var(--bg-well);
  --color-accent: var(--accent);
  --radius-panel: 20px;
  --radius-well: 12px;
}`,
    bullets: ["浅色、深色与跟随系统", "1px 细描边层级", "单一强调色体系"],
  },
  {
    id: "agents",
    label: "AI 代理索引",
    icon: Bot,
    specimenTitle: "GET /llms.txt",
    specimenCode: `# Linyi UI

- [液态玻璃透镜](/components/motion/liquid-glass-lens) (PRO)
  JSON: /r/liquid-glass-lens.json
  CLI: npx shadcn@latest add @linyi-ui/liquid-glass-lens`,
    bullets: ["自动同步组件清单", "支持复制参数化 Prompt", "标注依赖与授权分级"],
  },
];

export function ValuePropsSplit() {
  const [activeId, setActiveId] = useState<string>(VALUE_PROPS[0].id);
  const current = VALUE_PROPS.find((item) => item.id === activeId) ?? VALUE_PROPS[0];

  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-semibold tracking-tight">交付内容</h2>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-4 flex flex-col gap-2">
          {VALUE_PROPS.map((item) => {
            const active = item.id === current.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                className={`w-full rounded-[14px] px-3.5 min-h-[48px] text-left transition-colors cursor-pointer border flex items-center gap-2.5 ${
                  active
                    ? "bg-surface border-line-strong"
                    : "bg-transparent border-line hover:bg-surface/60"
                }`}
              >
                <Icon
                  className="w-4 h-4 flex-shrink-0"
                  style={{ color: active ? "var(--accent)" : "var(--fg-muted)" }}
                  aria-hidden="true"
                />
                <span className="text-xs font-medium text-fg">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8 specimen-panel p-4 flex flex-col justify-between">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={EASE_OUT}
              className="flex flex-1 flex-col justify-between gap-3.5"
            >
              <div
                data-theme="obsidian"
                className="rounded-well overflow-hidden flex-1"
                style={{
                  background: "#141412",
                  color: "#E6E4DC",
                  border: "1px solid rgba(255,252,245,0.10)",
                }}
              >
                <div
                  className="px-3.5 py-2 font-mono-num text-[11px] opacity-60"
                  style={{ borderBottom: "1px solid rgba(255,252,245,0.08)" }}
                >
                  {current.specimenTitle}
                </div>
                <pre className="p-4 font-mono-num text-xs leading-relaxed overflow-x-auto">
                  <code>{current.specimenCode}</code>
                </pre>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {current.bullets.map((b) => (
                  <div
                    key={b}
                    className="rounded-[10px] border border-line-well bg-surface-2 px-3 py-2 text-[11px] text-fg-secondary"
                  >
                    {b}
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
