import { SECTION_META, getCliCommand } from "@/data/catalog";
import { REGISTRY_ITEMS } from "@/generated/registry-items";
import { getRegistryApi } from "@/generated/registry-api";
import type { ApiComponent } from "@/registry/api-types";

export const dynamic = "force-static";

const INHERITED_LABEL = {
  "react-dom": "原生 DOM 属性",
  motion: "Motion 动画属性",
  other: "其他依赖属性",
} as const;

function escapeCell(text: string): string {
  return text.replace(/\|/g, "\\|").replace(/\n/g, " ");
}

function renderComponent(component: ApiComponent): string[] {
  const lines: string[] = [`#### \`<${component.name}>\``];
  if (component.description) lines.push(component.description);
  if (component.props.length > 0) {
    lines.push("", "| 属性 | 类型 | 必填 | 默认值 | 说明 |", "| --- | --- | :---: | --- | --- |");
    for (const prop of component.props) {
      const name = prop.source === "base-ui" ? `${prop.name}（Base UI）` : prop.name;
      lines.push(
        `| \`${escapeCell(name)}\` | \`${escapeCell(prop.type)}\` | ${prop.required ? "是" : ""} | ${
          prop.defaultValue ? `\`${escapeCell(prop.defaultValue)}\`` : ""
        } | ${escapeCell(prop.description ?? "")} |`
      );
    }
  } else {
    lines.push("", "无自定义属性。");
  }
  const inherited = component.inherited.map((i) => `${INHERITED_LABEL[i.from]} ${i.count} 项`);
  const notes = [
    inherited.length ? `另继承${inherited.join("、")}` : "",
    component.acceptsRef ? "支持 `ref` 透传" : "",
  ].filter(Boolean);
  if (notes.length) lines.push("", `> ${notes.join("；")}。`);
  lines.push("");
  return lines;
}

export function GET() {
  const lines: string[] = [
    "# Linyi UI 完整接口契约",
    "",
    "> 本文件由 `scripts/build-registry.ts` 基于 TypeScript 编译器接口自动生成，列出每个组件的导出符号、属性类型、默认值与最小可编译示例（示例已在构建时通过类型检查）。",
    "> 精简索引：https://linyiui.cn/llms.txt · 机器可读 JSON：https://linyiui.cn/r/registry-api.json · 设计规范：https://linyiui.cn/AGENTS.md",
    "",
    "## 使用约定",
    "- 免费组件安装：`npx shadcn@latest add https://linyiui.cn/r/<slug>.json`，源码写入 `components/linyi/<slug>.tsx`，导入路径为 `@/components/linyi/<slug>`。",
    "- Pro 组件的公开 JSON 不含实现。需要在 `components.json` 注册 `@linyi-ui-pro`，并设置环境变量 `LINYI_PRO_TOKEN` 后从私有源安装。",
    "- 首次接入需安装主题样式包：`npx shadcn@latest add https://linyiui.cn/r/linyi-theme.json`。",
    "- 属性表中标注「Base UI」的属性来自 `@base-ui/react` 原语，行为与官方文档一致；原生 DOM 属性不逐项列出。",
    "",
  ];

  for (const item of REGISTRY_ITEMS) {
    const api = getRegistryApi(item.section, item.slug);
    const name = item.registryName ?? item.slug;
    const sec = SECTION_META[item.section];
    lines.push(
      `## ${item.name}（${name}）`,
      "",
      `- 分类：${sec.label} · ${item.code} · ${item.tier.toUpperCase()}`,
      `- 说明：${item.summary}`,
      `- 文档：https://linyiui.cn/components/${item.section}/${item.slug}`,
      `- 安装：\`${getCliCommand(item, "npm")}\``,
      `- npm 依赖：${item.dependencies.join(", ") || "无"}`
    );
    if (!api) {
      lines.push("");
      continue;
    }
    const valueExports = api.exports.filter((e) => e.kind !== "type").map((e) => `\`${e.name}\``);
    const typeExports = api.exports.filter((e) => e.kind === "type").map((e) => `\`${e.name}\``);
    lines.push(`- 导出：${valueExports.join("、") || "无"}`);
    if (typeExports.length) lines.push(`- 类型导出：${typeExports.join("、")}`);
    lines.push("", "### 最小示例", "", "```tsx", api.example.trimEnd(), "```", "", "### 属性", "");
    for (const component of api.components) {
      lines.push(...renderComponent(component));
    }
  }

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
