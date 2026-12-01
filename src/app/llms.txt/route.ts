import { SECTION_META, getCliCommand } from "@/data/catalog";
import { PAGES } from "@/data/pages";
import { PRICES, yuan } from "@/data/pricing";
import { TEMPLATES } from "@/data/templates";
import { REGISTRY_ITEMS, getRegistrySource } from "@/generated/registry-sources";
import { getRegistryApi } from "@/generated/registry-api";

export const dynamic = "force-static";

export function GET() {
  const proCount = REGISTRY_ITEMS.filter((i) => i.tier === "pro").length;
  const freeCount = REGISTRY_ITEMS.length - proCount;

  const lines: string[] = [
    "# Linyi UI",
    "",
    "> 官网：https://linyiui.cn — 基于 Base UI、Tailwind CSS v4、Motion 与 Web Audio API 构建的 React 组件库，覆盖基础原语、东方雅集器物材质、动效组件、业务区块与 AI 代理套件，支持浅色东方素宣、深色端砚黑漆与原生 MCP 服务。",
    "",
    "## 主流 AI 编码代理快速适配（Claude Code / OpenAI Codex / Google Gemini / Cursor / VS Code）",
    "- 标准代理说明文件：https://linyiui.cn/AGENTS.md",
    "- 全量组件 Registry 索引：https://linyiui.cn/r/registry.json",
    "- 完整接口契约（导出符号、属性类型、默认值与最小可编译示例）：https://linyiui.cn/llms-full.txt",
    "- 机器可读属性契约 JSON：https://linyiui.cn/r/registry-api.json（单组件 JSON 的 `meta.api` 字段包含同样信息）",
    "- 单个组件 JSON 直链：https://linyiui.cn/r/<slug>.json（如 https://linyiui.cn/r/download-button.json）",
    "- 共享动效令牌：https://linyiui.cn/r/motion.json（曲线 `[0.16, 1, 0.3, 1]`，低质量弹簧）",
    "- 共享 Web Audio 音效引擎：https://linyiui.cn/r/sound.json（零外部音频文件）",
    "- 主题与样式包：https://linyiui.cn/r/linyi-theme.json（`npx shadcn@latest add https://linyiui.cn/r/linyi-theme.json`）",
    "",
    "### 原生 MCP 服务（推荐）",
    "- 源码位于仓库 `packages/mcp`（https://github.com/HHuiLin/linyi-ui），提供 `search_components`、`get_component`、`get_design_rules`、`list_presets` 四个只读工具，返回结构化数据。",
    "- 克隆仓库并执行 `npm install` 后注册：Claude Code `claude mcp add linyi-ui -- node /path/to/linyi-ui/packages/mcp/src/index.mjs`；Codex、Gemini CLI、Cursor、VS Code 的配置写法见 `packages/mcp/README.md`。",
    "- 仓库内运行时离线读取 `public/r/`，其他位置自动读取 https://linyiui.cn/r/ 线上清单。",
    "",
    "### Agent 专用约定",
    "- **Claude Code (`CLAUDE.md`)**：优先读取 `/llms.txt` 与 `/r/registry.json`，使用 `npx shadcn@latest add https://linyiui.cn/r/<slug>.json` 安装源码。",
    "- **OpenAI Codex (`AGENTS.md`)**：直接抓取 `/AGENTS.md` 获取安装流程与设计约束，禁止自行覆写东方素宣/端砚黑漆变量。",
    "- **Google Gemini CLI / Antigravity (`GEMINI.md`)**：直接通过 Registry JSON 校验组件依赖（`motion`、`lucide-react`、`@base-ui/react`），按需引入 `lib/sound.ts`。",
    "- **xAI Grok**：按下方清单选择对应 slug，生成使用 `@/components/linyi/<slug>` 的 React 19 + Tailwind CSS v4 代码。",
    "- **shadcn CLI (`components.json`)**：配置 `\"registries\": { \"@linyi-ui\": \"https://linyiui.cn/r/{name}.json\" }` 后可直接使用 `bunx --bun shadcn@latest add @linyi-ui/<slug>`。",
    "",
    "## 设计与文案规范",
    "- 仓库协作真源：参与源码迭代前先打开 `DESIGN_PRINCIPLES.md`，只读 `docs/规范/` 里跟这次改动有关的一份。`ROADMAP.md` 只读开头的执行指针和下一张未完成的任务卡。已完成阶段在 `docs/历程/`，任务卡写明要对照旧实现时再打开。跨项目通用版的目录为 `docs/通用规范.md`，细则在 `docs/通用/`。",
    "- 文案：自然、平实的中文，不用身体感动词、促销用语、网感词与模板句；词表在 `scripts/writing-rules.mjs`，`npm run writing:check` 在构建前自动检查。",
    "- 画布底色：东方素宣 #EFECE4 / 端砚黑漆 #12110F，1px 发丝描边，20/12px 同心圆角。",
    "- 按钮材质与触感：默认按钮（`Button` / `.ui-btn`）保持 1px 细描边平面触感与克制按压微收缩（`scale(0.975)`）；薄液态玻璃（`LiquidGlassButton` / `.lg-btn`）与 1px 边框流光（`.btn-beam`）仅用于每页 1–2 处核心主操作按钮；曲面折射透镜采用 WebGL 1 Snell 着色器。",
    "- 强调色：朱砂印泥 #C23B26（暗色 #DA523B），辅以松石黛绿 #2C6B5E，仅用于主操作与关键状态。",
    "- 交互底座：基于 @base-ui/react 无样式原语（MIT 开源）+ cva + cn()，零全局站点耦合。",
    "- 动效与性能红线：采用低质量弹簧（mass 0.3–0.6）与 `[0.16, 1, 0.3, 1]` 缓动曲线；连续手势用 `useMotionValue` + `useSpring` 直驱 `transform`/`clipPath`，禁止 `width` 布局重排与全屏 `mix-blend-mode` 叠层；多活组件展示区必须配合 `useInView` 懒挂载与 `contain: paint`。",
    "- 交互音效与卡片克制：零外部音频文件，基于 Web Audio API 实时合成轻触/按键/钟声/水泡/完成音，遵循全局静音开关与 `prefers-reduced-motion: reduce`；组件展示卡片与 Pro 入口不放多余方向箭头。",
    "- 文案约束：使用自然、平实的中性中文表达，删除冗余标语与装饰标签。",
    "",
    "## 页面与 Registry 入口",
    "- 首页: /",
    `- 全部组件总览 (${REGISTRY_ITEMS.length}): /components`,
    `- ${SECTION_META.ui.label}: /components/ui`,
    `- ${SECTION_META.motion.label}: /components/motion`,
    `- ${SECTION_META.oriental.label}: /components/oriental`,
    `- ${SECTION_META.agents.label}: /components/agents`,
    `- ${SECTION_META.blocks.label}: /components/blocks`,
    "- 区块与整页全宽预览: /blocks",
    ...PAGES.map(
      (page) =>
        `- [${page.name}](/pages/${page.slug}) (${page.code} · PRO): ${page.summary} 预览: /preview/pages/${page.slug}`
    ),
    "- 图表: /charts",
    "- 交互音效: /sounds",
    `- 完整交互模板: /templates (${TEMPLATES.map((tpl) => tpl.name).join(" / ")})`,
    "- Linyi Pro 组件与模板: /pro",
    "- 定价与授权: /pricing",
    "- 隐私政策: /privacy",
    "- 退款: /refunds",
    "- Agent 指导文档: /AGENTS.md",
    "- 完整属性契约文档: /llms-full.txt",
    "- 属性契约 JSON: /r/registry-api.json",
    "- shadcn Registry 索引: /r/registry.json",
    "- 主题与样式包: /r/linyi-theme.json (CLI: `npx shadcn@latest add https://linyiui.cn/r/linyi-theme.json`)",
    "",
    "## 授权概览",
    `- 开源免费 (¥0 · MIT): ${freeCount} 个组件可从公开清单直接安装。Pro 条目的公开 JSON 不含实现，需要私有令牌或买断授权。`,
    `- Pro 区块与整页 (${yuan(PRICES.blocksYearly)}/年 或 ${yuan(PRICES.blocksLifetime)} 买断): 全部 ${proCount} 个 Pro 区块与 ${PAGES.length} 套完整单页。`,
    `- Pro 全量含模板 (${yuan(PRICES.bundle)} 买断): 全部 Pro 区块、${PAGES.length} 套完整单页与全部整站模板，以及后续更新。`,
    `- 整站模板单买 (${yuan(PRICES.template)}): 只在模板页提供，不包含其余 Pro 区块。`,
    "",
    `## 已发布 Registry 真组件 (${REGISTRY_ITEMS.length})`,
  ];

  for (const item of REGISTRY_ITEMS) {
    const src = getRegistrySource(item.section, item.slug);
    const sec = SECTION_META[item.section];
    const api = getRegistryApi(item.section, item.slug);
    const exportsText = api
      ? api.exports
          .filter((e) => e.kind !== "type")
          .map((e) => e.name)
          .join(", ")
      : "";
    lines.push(
      `- [${item.name}](/components/${item.section}/${item.slug}) (${sec.label} · ${item.code} · ${item.tier.toUpperCase()}): ${item.summary} | JSON: ${src?.registryUrl ?? `/r/${item.registryName ?? item.slug}.json`}${item.tier === "pro" ? " | 需私有令牌或买断授权，公开清单不含实现" : ""} | CLI: \`${item.tier === "pro" ? "配置 @linyi-ui-pro 与 LINYI_PRO_TOKEN 后安装" : getCliCommand(item, "npm")}\` | 导出: ${exportsText || "无"} | 依赖: ${item.dependencies.join(", ") || "无"}`
    );
  }

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
