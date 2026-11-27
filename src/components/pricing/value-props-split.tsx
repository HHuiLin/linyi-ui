"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Layers, Sparkles, Terminal, ShieldCheck, Cpu, Palette, Code2, Bot } from "lucide-react";
import { EASE_OUT } from "@/lib/motion";

const PILLARS = [
  {
    title: "Base UI 无样式原语",
    desc: "基于 @base-ui/react 构建基础交互、焦点管理、Portal 定位与 ARIA 语义。",
    icon: Layers,
  },
  {
    title: "克制平面触感与光学材质",
    desc: "常规控件默认 1px 细描边纯平触感；核心主按钮使用薄液态玻璃与 1px 边框流光，折射透镜采用 WebGL 1 着色器。",
    icon: Sparkles,
  },
  {
    title: "shadcn Registry 源码交付",
    desc: "通过单条 CLI 命令将组件 TSX 源码与工具函数写入本地仓库，无黑盒封装。",
    icon: Terminal,
  },
  {
    title: "四套主题预设与三档密度",
    desc: "支持东方素宣、端砚黑漆与中性浅深四套预设，配合紧凑/标准/宽松信息密度与 8 色低饱和图表色板。",
    icon: ShieldCheck,
  },
] as const;

export function TechnicalPillars() {
  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-semibold tracking-tight">技术规格</h2>

      <div className="lacquer-panel grid grid-cols-1 md:grid-cols-2 rounded-panel overflow-hidden">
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
    label: "CLI 与标准 Registry",
    icon: Terminal,
    specimenTitle: "components.json",
    specimenCode: `{
  "registries": {
    "@linyi-ui": "https://linyiui.cn/r/{name}.json"
  }
}

// 免配置直链安装
npx shadcn@latest add https://linyiui.cn/r/button.json`,
    bullets: ["自动转换导入路径", "支持 bun / npm / pnpm / yarn", "提供完整 Registry JSON"],
  },
  {
    id: "ownership",
    label: "源码直接写入仓库",
    icon: Code2,
    specimenTitle: "components/linyi/button.tsx",
    specimenCode: `export const buttonVariants = cva(
  "ui-btn outline-none focus-visible:ring-2",
  {
    variants: {
      variant: {
        surface: "ui-btn-default",
        dark: "ui-btn-solid",
        ghost: "ui-btn-ghost",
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
  stiffness: 500,
  damping: 30,
  mass: 0.55,
};

export const EASE_OUT = {
  duration: 0.22,
  ease: [0.16, 1, 0.3, 1],
};`,
    bullets: ["统一低质量弹簧配置", "仅驱动 transform / opacity", "支持 Reduced Motion"],
  },
  {
    id: "tokens",
    label: "四套主题预设与三档密度",
    icon: Palette,
    specimenTitle: "src/styles/tokens.css",
    specimenCode: `<html data-theme="paper" data-preset="xuan" data-density="default">

/* 四套预设：东方素宣 / 端砚黑漆 / 中性浅色 / 中性深色 */
/* 三档密度：compact / default / comfortable */
@theme inline {
  --color-canvas: var(--bg-canvas);
  --color-surface: var(--bg-surface);
  --color-accent: var(--accent);
  --color-chart-1: var(--chart-1);
}`,
    bullets: ["东方素宣与中性极简热切换", "紧凑/标准/宽松密度缩放", "8 色低饱和图表调色盘"],
  },
  {
    id: "agents",
    label: "AI 代理索引与 MCP",
    icon: Bot,
    specimenTitle: "/llms.txt · /llms-full.txt · packages/mcp",
    specimenCode: `# 原生 MCP 工具（@linyi-ui/mcp）
- search_components: 按场景与分类检索组件
- get_component: 返回源码、属性契约与已校验最小示例
- get_design_rules: 按主题读取设计、动效与写作规范
- list_presets: 列出四套主题预设与三档密度

# 静态索引
GET /llms.txt · /llms-full.txt · /r/registry-api.json`,
    bullets: ["自动提取全部 128 份属性契约", "构建期校验最小可编译示例", "本地/线上双模式 MCP 服务"],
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
                aria-pressed={active}
                className={`w-full rounded-[14px] px-3.5 min-h-[48px] text-left flex items-center gap-2.5 ${
                  active
                    ? "tactile !bg-[image:var(--tactile-bg-hover)] !shadow-[var(--tactile-shadow-hover)] !border-[var(--line-strong)]"
                    : "tactile-ghost border border-transparent"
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
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={EASE_OUT}
            className="flex flex-1 flex-col justify-between gap-3.5"
          >
            <div
              data-theme="obsidian"
              className="rounded-well overflow-hidden flex-1"
              style={{
                background: "var(--code-surface-bg, #141412)",
                color: "var(--code-surface-fg, #E6E4DC)",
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
        </div>
      </div>
    </section>
  );
}
