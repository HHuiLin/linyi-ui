"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Check, RefreshCw, Terminal, FileText, Sparkles } from "lucide-react";
import { CATALOG_ITEMS } from "@/data/catalog";
import { SPRING_SNAPPY, EASE_OUT } from "@/lib/motion";
import { playSound } from "@/lib/sound";
import { SpringTabs } from "@/components/ui/spring-tabs";
import { CopyButton } from "@/components/ui/copy-button";
import {
  SUPPORTED_AGENTS,
  type SupportedAgentId,
} from "@/components/home/agent-brand-icons";

type PM = "bun" | "npm" | "pnpm" | "yarn";
type CliMode = "url" | "namespace";

const PM_OPTIONS = [
  { id: "bun" as PM, label: "bun" },
  { id: "npm" as PM, label: "npm" },
  { id: "pnpm" as PM, label: "pnpm" },
  { id: "yarn" as PM, label: "yarn" },
] as const;

const CLI_MODE_OPTIONS = [
  { id: "url" as CliMode, label: "直链" },
  { id: "namespace" as CliMode, label: "@linyi-ui" },
] as const;

const CLI_SLUGS = [
  { slug: "download-button", file: "components/linyi/download-button.tsx", deps: "motion, sound" },
  { slug: "bookshelf", file: "components/linyi/bookshelf.tsx", deps: "motion" },
  { slug: "cinnabar-seal", file: "components/linyi/cinnabar-seal.tsx", deps: "motion, sound" },
  { slug: "prompt-input", file: "components/linyi/prompt-input.tsx", deps: "lucide-react" },
];

const AGENT_SCENARIOS = [
  {
    id: "download",
    label: "音效下载",
    prompt: "加入一个带弹簧进度条和完成提示音的下载按钮",
    searchCall: 'mcp · search_components("下载按钮") → download-button (M.33)',
    installCall: "npx shadcn@latest add https://linyiui.cn/r/download-button.json",
    reply: "已通过 MCP 检索并安装 download-button 与 lib/sound.ts，零外部音频依赖，支持全局静音切换。",
  },
  {
    id: "seal",
    label: "朱砂印鉴",
    prompt: "给作品详情页增加一个可按压落印的宣纸朱砂印鉴",
    searchCall: 'mcp · get_component("E.04") → cinnabar-seal (E.04)',
    installCall: "npx shadcn@latest add https://linyiui.cn/r/cinnabar-seal.json",
    reply: "已匹配东方雅集组件 cinnabar-seal（E.04），写入阴文/阳文刻法参数、落印音效与素宣底色变量。",
  },
  {
    id: "prompt",
    label: "指令输入",
    prompt: "为工作台底部接入支持模型切换的 AI 指令输入框",
    searchCall: 'agent · fetch("/r/registry-api.json") → prompt-input (A.03)',
    installCall: "npx shadcn@latest add https://linyiui.cn/r/prompt-input.json",
    reply: "已安装 prompt-input 并读取完整属性契约，支持受控上下文、流式停止生成与快捷键提交。",
  },
] as const;

const AGENT_CONFIGS: Record<
  SupportedAgentId,
  {
    fileLabel: string;
    hint: string;
    snippet: string;
  }
> = {
  claude: {
    fileLabel: "CLAUDE.md / MCP",
    hint: "粘贴至 CLAUDE.md 并注册本地 MCP 服务，Claude Code 可直接检索组件与属性契约。",
    snippet: `# Linyi UI (Claude Code)\n- Docs Index: https://linyiui.cn/llms.txt\n- Full API: https://linyiui.cn/llms-full.txt\n- Agent Guide: https://linyiui.cn/AGENTS.md\n- Install: npx shadcn@latest add https://linyiui.cn/r/<slug>.json\n- MCP: claude mcp add linyi-ui -- node /path/to/linyi-ui/packages/mcp/src/index.mjs`,
  },
  codex: {
    fileLabel: "AGENTS.md / config.toml",
    hint: "兼容 OpenAI Codex CLI 的 AGENTS.md 仓库约定与 ~/.codex/config.toml MCP 配置。",
    snippet: `# AGENTS.md — Linyi UI\n1. Fetch https://linyiui.cn/llms.txt or https://linyiui.cn/r/registry.json\n2. Run: npx shadcn@latest add https://linyiui.cn/r/<slug>.json\n3. Preserve 1px hairline borders, 20/12px concentric radii, and Web Audio hooks.\n# MCP (~/.codex/config.toml)\n[mcp_servers.linyi-ui]\ncommand = "node"\nargs = ["/path/to/linyi-ui/packages/mcp/src/index.mjs"]`,
  },
  gemini: {
    fileLabel: "GEMINI.md / settings.json",
    hint: "适用于 Google Gemini CLI 与 Antigravity，直接读取 Registry 与原生 MCP 工具。",
    snippet: `# GEMINI.md — Linyi UI\n- Component Index: https://linyiui.cn/llms.txt\n- API Contracts: https://linyiui.cn/r/registry-api.json\n- Theme Pack: npx shadcn@latest add https://linyiui.cn/r/linyi-theme.json\n- Sound Engine: https://linyiui.cn/r/sound.json\n- MCP (~/.gemini/settings.json): "mcpServers": { "linyi-ui": { "command": "node", "args": ["/path/to/linyi-ui/packages/mcp/src/index.mjs"] } }`,
  },
  cursor: {
    fileLabel: ".cursor/mcp.json",
    hint: "在项目中添加 .cursor/mcp.json 后，Cursor 可直接调用 4 个只读 MCP 工具查询源码与规范。",
    snippet: `{\n  "mcpServers": {\n    "linyi-ui": {\n      "command": "node",\n      "args": ["/path/to/linyi-ui/packages/mcp/src/index.mjs"]\n    }\n  }\n}\n// 也可在规则中引用 https://linyiui.cn/llms-full.txt`,
  },
  shadcn: {
    fileLabel: "components.json",
    hint: "在 components.json 注册 @linyi-ui 命名空间，或直接使用免配置完整 URL 安装。",
    snippet: `{\n  "registries": {\n    "@linyi-ui": "https://linyiui.cn/r/{name}.json"\n  }\n}\n// 注册后可用: bunx --bun shadcn@latest add @linyi-ui/download-button\n// 免配置直链: bunx --bun shadcn@latest add https://linyiui.cn/r/download-button.json`,
  },
};

const THEME_SWATCHES = [
  { name: "东方素宣", hex: "#EFECE4", border: "rgba(54,44,30,0.16)" },
  { name: "端砚黑漆", hex: "#12110F", border: "rgba(245,236,218,0.18)" },
  { name: "朱砂印泥", hex: "#C23B26", border: "rgba(194,59,38,0.35)" },
  { name: "松石黛绿", hex: "#2C6B5E", border: "rgba(44,107,94,0.35)" },
];

const THEME_CMD = "npx shadcn@latest add https://linyiui.cn/r/linyi-theme.json";

export function AgentBento({
  selectedAgent = "claude",
  onSelectAgent,
}: {
  selectedAgent?: SupportedAgentId;
  onSelectAgent?: (id: SupportedAgentId) => void;
}) {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [pm, setPm] = useState<PM>("bun");
  const [cliMode, setCliMode] = useState<CliMode>("url");
  const [cliIdx, setCliIdx] = useState(0);
  const [internalAgent, setInternalAgent] = useState<SupportedAgentId>(selectedAgent);

  const activeAgent = onSelectAgent ? selectedAgent : internalAgent;
  const setActiveAgent = (id: SupportedAgentId) => {
    playSound("tap", { volume: 0.45 });
    if (onSelectAgent) onSelectAgent(id);
    else setInternalAgent(id);
  };

  const scenario = AGENT_SCENARIOS[scenarioIdx];
  const currentCli = CLI_SLUGS[cliIdx % CLI_SLUGS.length];
  const agentConfig = AGENT_CONFIGS[activeAgent];

  const cliTarget =
    cliMode === "url"
      ? `https://linyiui.cn/r/${currentCli.slug}.json`
      : `@linyi-ui/${currentCli.slug}`;

  const cliCommand =
    pm === "bun"
      ? `bunx --bun shadcn@latest add ${cliTarget}`
      : pm === "pnpm"
      ? `pnpm dlx shadcn@latest add ${cliTarget}`
      : pm === "yarn"
      ? `yarn dlx shadcn@latest add ${cliTarget}`
      : `npx shadcn@latest add ${cliTarget}`;

  return (
    <section id="landing-agents" className="space-y-5 scroll-mt-20">
      {/* Two-tone section header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <h2 className="text-2xl sm:text-[1.75rem] font-medium tracking-tight leading-tight max-w-2xl">
          <span>为编码代理构建。</span>
          <span style={{ color: "var(--fg-secondary)" }}>
            适配 Claude Code、Codex、Gemini 与 Cursor，支持 MCP 检索与源码写入。
          </span>
        </h2>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto flex-shrink-0">
          <a
            href="/AGENTS.md"
            className="ui-btn ui-btn-default h-8 px-3 text-xs"
          >
            <span>AGENTS.md</span>
          </a>
          <a
            href="/llms-full.txt"
            className="ui-btn ui-btn-default h-8 px-3 text-xs"
          >
            <span>llms-full.txt</span>
          </a>
          <a
            href="/llms.txt"
            className="ui-btn ui-btn-default h-8 px-3.5 text-xs"
          >
            <span>查看 llms.txt</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Asymmetric 3-Column Bento Grid: (2 + 1) / (1 + 2) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {/* Card 1 (col-span-2): Agent Discovery & Install Flow */}
        <div className="specimen-panel lg:col-span-2 flex flex-col">
          <div className="inset-well flex-1 p-4 sm:p-5 flex flex-col justify-between gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-num" style={{ color: "var(--fg-muted)" }}>
                <Sparkles className="w-3.5 h-3.5" style={{ color: "var(--accent)" }} />
                <span>AGENT WORKFLOW</span>
              </div>

              <div className="flex flex-wrap items-center gap-1">
                {AGENT_SCENARIOS.map((item, idx) => {
                  const active = idx === scenarioIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        playSound("tap", { volume: 0.45 });
                        setScenarioIdx(idx);
                      }}
                      className="px-2.5 h-6 rounded-full text-[11px] cursor-pointer transition-colors"
                      style={{
                        background: active ? "var(--bg-surface)" : "transparent",
                        color: active ? "var(--fg-primary)" : "var(--fg-muted)",
                        border: active ? "1px solid var(--line-strong)" : "1px solid transparent",
                      }}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <motion.div
              key={scenario.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={EASE_OUT}
              className="space-y-2.5"
            >
              {/* User prompt bubble */}
              <div className="flex justify-end">
                <div
                  className="px-3.5 py-2 rounded-[14px] text-xs max-w-[85%]"
                  style={{
                    background: "var(--bg-inverse)",
                    color: "var(--fg-inverse)",
                  }}
                >
                  {scenario.prompt}
                </div>
              </div>

              {/* Tool call boxes */}
              <div className="space-y-1.5">
                <div
                  className="px-3 py-2 rounded-[10px] font-mono-num text-[11px] flex items-center gap-2 overflow-x-auto no-scrollbar"
                  style={{
                    background: "var(--bg-surface)",
                    border: "1px solid var(--line-subtle)",
                    color: "var(--fg-secondary)",
                  }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                    style={{ background: "var(--status-success)" }}
                  />
                  <span className="truncate">{scenario.searchCall}</span>
                </div>
                <div
                  className="px-3 py-2 rounded-[10px] font-mono-num text-[11px] flex items-center gap-2 overflow-x-auto no-scrollbar"
                  style={{
                    background: "var(--bg-surface)",
                    border: "1px solid var(--line-subtle)",
                    color: "var(--fg-secondary)",
                  }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                    style={{ background: "var(--accent)" }}
                  />
                  <span className="truncate">{scenario.installCall}</span>
                </div>
              </div>

              {/* Agent summary reply */}
              <div
                className="px-3.5 py-2.5 rounded-[12px] text-xs leading-relaxed"
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--line-subtle)",
                  color: "var(--fg-secondary)",
                }}
              >
                {scenario.reply}
              </div>
            </motion.div>
          </div>

          <div className="px-2.5 pt-2.5 pb-1 flex items-baseline justify-between gap-2">
            <div>
              <h3 className="text-xs font-medium">结构化检索与属性契约</h3>
              <p className="text-[11px] mt-0.5" style={{ color: "var(--fg-secondary)" }}>
                全量 {CATALOG_ITEMS.length} 个组件均暴露元信息、属性契约、最小可编译示例与 CLI 路径，便于代理直接匹配。
              </p>
            </div>
          </div>
        </div>

        {/* Card 2 (col-span-1): One Command CLI */}
        <div className="specimen-panel flex flex-col">
          <div className="inset-well flex-1 p-4 flex flex-col justify-between gap-3">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <SpringTabs
                layoutId="home-agent-cli-pm"
                ariaLabel="包管理器"
                size="sm"
                options={PM_OPTIONS}
                value={pm}
                onChange={(next) => {
                  playSound("tap", { volume: 0.45 });
                  setPm(next);
                }}
              />
              <div className="flex items-center gap-1">
                <SpringTabs
                  layoutId="home-agent-cli-mode"
                  ariaLabel="CLI 格式"
                  size="sm"
                  options={CLI_MODE_OPTIONS}
                  value={cliMode}
                  onChange={(next) => {
                    playSound("tap", { volume: 0.45 });
                    setCliMode(next);
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    playSound("tap", { volume: 0.5 });
                    setCliIdx((i) => i + 1);
                  }}
                  className="tactile-ghost w-7 h-7 rounded-full inline-flex items-center justify-center cursor-pointer"
                  style={{ color: "var(--fg-secondary)" }}
                  aria-label="切换示例组件"
                  title="切换示例组件"
                >
                  <motion.span
                    className="inline-flex"
                    animate={{ rotate: cliIdx * 180 }}
                    transition={SPRING_SNAPPY}
                  >
                    <RefreshCw className="w-3 h-3" />
                  </motion.span>
                </button>
              </div>
            </div>

            <div
              className="rounded-[10px] p-3 font-mono-num text-[11px] space-y-2.5"
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--line-subtle)",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span style={{ color: "var(--fg-muted)" }}>$</span>
                  <span className="truncate text-[var(--fg-primary)]">{cliCommand}</span>
                </div>
                <CopyButton text={cliCommand} label="复制" toastMessage="已复制安装命令" />
              </div>

              <div
                className="pt-2 space-y-1 text-[11px]"
                style={{
                  borderTop: "1px solid var(--line-subtle)",
                  color: "var(--fg-secondary)",
                }}
              >
                <div className="flex items-center gap-1.5">
                  <Check className="w-3 h-3 flex-shrink-0" style={{ color: "var(--status-success)" }} />
                  <span>Checking registry.</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-3 h-3 flex-shrink-0" style={{ color: "var(--status-success)" }} />
                  <span>Installing {currentCli.deps}.</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-3 h-3 flex-shrink-0" style={{ color: "var(--status-success)" }} />
                  <span className="truncate">Created {currentCli.file}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="px-2.5 pt-2.5 pb-1">
            <h3 className="text-xs font-medium">一条命令写入源码</h3>
            <p className="text-[11px] mt-0.5" style={{ color: "var(--fg-secondary)" }}>
              默认提供免配置直链，也可在 components.json 注册 @linyi-ui 命名空间。
            </p>
          </div>
        </div>

        {/* Card 3 (col-span-1): Theme Token Sync */}
        <div className="specimen-panel flex flex-col">
          <div className="inset-well flex-1 p-4 flex flex-col justify-between gap-4">
            <div className="flex items-center gap-1.5 text-[11px] font-mono-num" style={{ color: "var(--fg-muted)" }}>
              <Terminal className="w-3.5 h-3.5" />
              <span>THEME TOKENS</span>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {THEME_SWATCHES.map((sw) => (
                <div key={sw.name} className="space-y-1.5">
                  <div
                    className="h-10 rounded-[8px]"
                    style={{
                      background: sw.hex,
                      border: `1px solid ${sw.border}`,
                    }}
                  />
                  <div className="text-[10px] leading-tight truncate">{sw.name}</div>
                  <div className="font-mono-num text-[9px]" style={{ color: "var(--fg-muted)" }}>
                    {sw.hex}
                  </div>
                </div>
              ))}
            </div>

            <div
              className="px-3 py-2 rounded-[10px] flex items-center justify-between gap-2"
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--line-subtle)",
              }}
            >
              <code className="font-mono-num text-[11px] truncate" style={{ color: "var(--fg-primary)" }}>
                {THEME_CMD}
              </code>
              <CopyButton text={THEME_CMD} label="复制" toastMessage="已复制主题安装命令" />
            </div>
          </div>

          <div className="px-2.5 pt-2.5 pb-1">
            <h3 className="text-xs font-medium">同步四套主题与三档密度</h3>
            <p className="text-[11px] mt-0.5" style={{ color: "var(--fg-secondary)" }}>
              涵盖东方素宣、端砚黑漆与中性浅深四套预设，以及紧凑/标准/宽松信息密度与 8 色图表色板。
            </p>
          </div>
        </div>

        {/* Card 4 (col-span-2): Multi-Agent Adapter & Native MCP */}
        <div className="specimen-panel lg:col-span-2 flex flex-col">
          <div className="inset-well flex-1 p-4 sm:p-5 flex flex-col justify-between gap-3.5">
            {/* Agent switcher pills with brand icons */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                {SUPPORTED_AGENTS.map(({ id, label, Icon }) => {
                  const active = activeAgent === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveAgent(id)}
                      className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full text-[11px] font-medium cursor-pointer transition-colors"
                      style={{
                        background: active ? "var(--bg-surface)" : "transparent",
                        color: active ? "var(--fg-primary)" : "var(--fg-secondary)",
                        border: active ? "1px solid var(--line-strong)" : "1px solid transparent",
                      }}
                    >
                      <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>

              <span className="font-mono-num text-[10px]" style={{ color: "var(--fg-muted)" }}>
                {agentConfig.fileLabel}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-stretch">
              <motion.div
                key={activeAgent}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={EASE_OUT}
                className="md:col-span-8 rounded-[10px] p-3.5 font-mono-num text-[11px] leading-relaxed overflow-x-auto no-scrollbar flex flex-col justify-between gap-2.5"
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--line-subtle)",
                  color: "var(--fg-secondary)",
                }}
              >
                <pre className="m-0 whitespace-pre-wrap break-words font-mono-num text-[11px] leading-relaxed text-[var(--fg-primary)]">
                  {agentConfig.snippet}
                </pre>
                <div className="flex items-center justify-between gap-2 pt-2" style={{ borderTop: "1px solid var(--line-subtle)" }}>
                  <span className="text-[10px] font-sans truncate" style={{ color: "var(--fg-muted)" }}>
                    {agentConfig.hint}
                  </span>
                  <CopyButton
                    text={agentConfig.snippet}
                    label="复制配置"
                    toastMessage={`已复制 ${agentConfig.fileLabel} 配置`}
                  />
                </div>
              </motion.div>

              <div className="md:col-span-4 flex flex-col">
                <div
                  className="flex-1 rounded-[12px] p-3 flex flex-col justify-between gap-2"
                  style={{
                    background: "var(--bg-surface)",
                    border: "1px solid var(--line-subtle)",
                  }}
                >
                  <div className="flex items-center justify-between text-[11px] font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" style={{ color: "var(--accent)" }} />
                      <span>代理与 MCP 入口</span>
                    </span>
                    <span className="font-mono-num text-[10px]" style={{ color: "var(--fg-muted)" }}>
                      MCP READY
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <a
                      href="/llms.txt"
                      className="ui-btn ui-btn-default h-7 px-2.5 text-[11px] justify-between"
                    >
                      <span>/llms.txt</span>
                      <ArrowRight className="w-3 h-3 opacity-60" />
                    </a>
                    <a
                      href="/llms-full.txt"
                      className="ui-btn ui-btn-default h-7 px-2.5 text-[11px] justify-between"
                    >
                      <span>/llms-full.txt</span>
                      <ArrowRight className="w-3 h-3 opacity-60" />
                    </a>
                    <a
                      href="/AGENTS.md"
                      className="ui-btn ui-btn-default h-7 px-2.5 text-[11px] justify-between"
                    >
                      <span>/AGENTS.md</span>
                      <ArrowRight className="w-3 h-3 opacity-60" />
                    </a>
                    <a
                      href="/r/registry-api.json"
                      className="ui-btn ui-btn-default h-7 px-2.5 text-[11px] justify-between"
                    >
                      <span>/r/registry-api.json</span>
                      <ArrowRight className="w-3 h-3 opacity-60" />
                    </a>
                    <a
                      href="https://github.com/HHuiLin/linyi-ui/tree/main/packages/mcp"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ui-btn ui-btn-default h-7 px-2.5 text-[11px] justify-between"
                    >
                      <span>packages/mcp</span>
                      <ArrowRight className="w-3 h-3 opacity-60" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="px-2.5 pt-2.5 pb-1">
            <h3 className="text-xs font-medium">原生 MCP 与主流编码代理适配</h3>
            <p className="text-[11px] mt-0.5" style={{ color: "var(--fg-secondary)" }}>
              提供 /llms.txt、/llms-full.txt、/AGENTS.md、属性契约 JSON 与本地 MCP 服务，支持 Claude Code、Codex、Gemini CLI、Cursor 与 shadcn CLI。
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
