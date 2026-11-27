import { SECTION_META, getCliCommand } from "@/data/catalog";
import { REGISTRY_ITEMS, getRegistrySource } from "@/generated/registry-sources";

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
    "> 官网：https://linyiui.cn — 光学液态玻璃与动效 React 组件库（Next.js + Tailwind CSS v4 + Base UI + Motion）。",
    "",
    "## 设计与文案规范",
    "- 画布底色：东方素宣 #EFECE4 / 端砚黑漆 #12110F，1px 发丝描边，20/12px 同心圆角。",
    "- 强调色：朱砂印泥 #C23B26（暗色 #DA523B），辅以松石黛绿 #2C6B5E，仅用于主操作与关键状态。",
    "- 交互底座：基于 @base-ui/react 无样式原语（MIT 开源）+ cva + cn()，零全局站点耦合。",
    "- 液态玻璃策略：常规按钮采用 5 层光学 CSS（blur 2.4px + saturate 185% + 1.25px 对角菲涅尔亮边 + 弹性按压），旗舰透镜采用 WebGL 1 Snell 折射着色器。",
    "- 文案约束：使用自然、平实的中性中文表达，删除冗余标语与装饰标签。",
    "",
    "## 页面与 Registry 入口",
    "- 首页: /",
    "- 基础交互原语: /components/ui",
    "- 光学与动效组件: /components/motion",
    "- 东方雅集历代材质与器物: /components/oriental",
    "- AI 代理目录: /components/agents",
    "- 整页区块目录: /components/blocks",
    "- 完整交互模板: /templates (AI 产品官网 / AI 代理工作台 / SaaS 数据控制台 / 东方器物品牌官网)",
    "- Linyi Pro 全景页: /pro",
    "- 定价、席位计算与激活: /pricing",
    "- shadcn Registry 索引: /r/registry.json",
    "- 主题与液态玻璃样式包: /r/linyi-theme.json (CLI: `npx shadcn@latest add @linyi-ui/linyi-theme`)",
    "",
    "## 授权概览",
    `- Free (¥0 · MIT): ${freeCount} 个组件源码直接安装，全站 ${REGISTRY_ITEMS.length} 个组件开放交互预览与演播态。`,
    `- UI 与区块版 (¥299/年 或 ¥499 买断): ${uiProCount} 个 Pro 光学动效与业务区块；买断版额外包含 2 套整站模板（AI 产品官网 + SaaS 控制台）。`,
    `- 东方雅集套件 (¥399 买断): 全部 ${orientalItems.length} 个历代东方器物与水墨材质组件（含 ${orientalProCount} 个 Pro 源码）、五朝代材质 Token 预设与「东方器物品牌官网」整站模板。`,
    `- AI 代理套件 (¥399 买断): 全部 ${agentItems.length} 个 AI 代理组件（含 ${agentProCount} 个 Pro）与 AI 代理工作台模板。`,
    `- Pro 全量合集 (¥699 买断): 完整包含全部 ${proCount} 个 Pro 组件区块（UI + 东方雅集 + AI）+ 全部 4 套整站模板及后续更新，团队 2–50 席支持阶梯折扣。`,
    "",
    `## 已发布 Registry 真组件 (${REGISTRY_ITEMS.length})`,
  ];

  for (const item of REGISTRY_ITEMS) {
    const src = getRegistrySource(item.section, item.slug);
    const sec = SECTION_META[item.section];
    lines.push(
      `- [${item.name}](/components/${item.section}/${item.slug}) (${sec.label} · ${item.code} · ${item.tier.toUpperCase()}): ${item.summary} | JSON: ${src?.registryUrl ?? `/r/${item.registryName ?? item.slug}.json`} | CLI: \`${getCliCommand(item, "npm")}\` | 依赖: ${item.dependencies.join(", ") || "无"}`
    );
  }

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
