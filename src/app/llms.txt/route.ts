import { SECTION_META, getCliCommand } from "@/data/catalog";
import { PRICES, yuan } from "@/data/pricing";
import { REGISTRY_ITEMS, getRegistrySource } from "@/generated/registry-sources";
import { getRegistryApi } from "@/generated/registry-api";

export const dynamic = "force-static";

export function GET() {
  const proCount = REGISTRY_ITEMS.filter((i) => i.tier === "pro").length;
  const freeCount = REGISTRY_ITEMS.length - proCount;
  const orientalItems = REGISTRY_ITEMS.filter((i) => i.section === "oriental");
  const orientalProCount = orientalItems.filter((i) => i.tier === "pro").length;
  const agentItems = REGISTRY_ITEMS.filter((i) => i.section === "agents");
  const agentProCount = agentItems.filter((i) => i.tier === "pro").length;
  const uiProCount = proCount - orientalProCount - agentProCount;

  const lines: string[] = [
    "# Linyi UI",
    "",
    "> 官网：https://linyiui.cn — 基于 Base UI、Tailwind CSS v4、Motion 与 Web Audio API 构建的生产级 React 组件库，覆盖基础原语、东方雅集器物材质、动效组件、业务区块与 AI 代理套件，支持四套主题预设与原生 MCP 服务。",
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
    "- 仓库协作真源：参与源码迭代前须先阅读仓库根目录的 `DESIGN_PRINCIPLES.md`（文案与写作、视觉、动效、性能、无障碍、工程契约、测试与回填协议）与 `ROADMAP.md`（分阶段执行手册）；跨项目可复制的通用版为 `docs/通用规范.md`。",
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
    "- 数据可视化与图表聚合页: /charts",
    "- 交互音效试听与引擎聚合页: /sounds",
    "- 完整交互模板: /templates (AI 产品官网 / AI 代理工作台 / SaaS 数据控制台 / 东方器物品牌官网)",
    "- Linyi Pro 全景页: /pro",
    "- 定价、席位计算与授权说明: /pricing",
    "- 隐私政策: /privacy",
    "- 退款: /refunds",
    "- Agent 指导文档: /AGENTS.md",
    "- 完整属性契约文档: /llms-full.txt",
    "- 属性契约 JSON: /r/registry-api.json",
    "- shadcn Registry 索引: /r/registry.json",
    "- 主题与样式包: /r/linyi-theme.json (CLI: `npx shadcn@latest add https://linyiui.cn/r/linyi-theme.json`)",
    "",
    "## 授权概览",
    `- Free (¥0 · MIT): ${freeCount} 个组件源码直接安装，全站 ${REGISTRY_ITEMS.length} 个组件开放交互预览与演播态。`,
    `- UI 与区块版 (${yuan(PRICES.uiYearly)}/年 或 ${yuan(PRICES.uiLifetime)} 买断): ${uiProCount} 个 Pro 光学动效与业务区块；买断版额外包含 2 套整站模板（AI 产品官网 + SaaS 控制台）。`,
    `- 东方雅集套件 (${yuan(PRICES.oriental)} 买断): 全部 ${orientalItems.length} 个历代东方器物与水墨材质组件（含 ${orientalProCount} 个 Pro 源码）、五朝代材质 Token 预设与「东方器物品牌官网」整站模板。`,
    `- AI 代理套件 (${yuan(PRICES.ai)} 买断): 全部 ${agentItems.length} 个 AI 代理组件（含 ${agentProCount} 个 Pro）与 AI 代理工作台模板。`,
    `- 整站模板单买 (${yuan(PRICES.template)}): 四套均可单独购买；套件和全量合集已包含对应模板。`,
    `- Pro 全量合集 (${yuan(PRICES.bundle)} 买断): 完整包含全部 ${proCount} 个 Pro 组件区块（UI + 东方雅集 + AI）+ 全部 4 套整站模板及后续更新，团队 2–50 席支持阶梯折扣。`,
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
      `- [${item.name}](/components/${item.section}/${item.slug}) (${sec.label} · ${item.code} · ${item.tier.toUpperCase()}): ${item.summary} | JSON: ${src?.registryUrl ?? `/r/${item.registryName ?? item.slug}.json`} | CLI: \`${getCliCommand(item, "npm")}\` | 导出: ${exportsText || "无"} | 依赖: ${item.dependencies.join(", ") || "无"}`
    );
  }

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
