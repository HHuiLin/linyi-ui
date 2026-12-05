/**
 * 代理清单生成：在构建时输出主题预设清单 public/r/presets.json 与设计规范清单 public/r/design-rules.json，
 * 供 MCP 服务（packages/mcp）与外部编码代理在本地或线上统一读取。
 */
import { promises as fs } from "node:fs";
import path from "node:path";

interface PresetSource {
  id: string;
  file: string;
  name: string;
  mode: "light" | "dark";
  family: "xuan";
  attributes: Record<string, string>;
  description: string;
}

const PRESETS: PresetSource[] = [
  {
    id: "xuan-paper",
    file: "src/styles/presets/xuan-paper.css",
    name: "东方素宣（浅色）",
    mode: "light",
    family: "xuan",
    attributes: { "data-theme": "light" },
    description: "默认预设：温润楮纸底色、朱砂主色与松石黛绿状态色，适合品牌官网与东方雅集组件。",
  },
  {
    id: "inkstone-obsidian",
    file: "src/styles/presets/inkstone-obsidian.css",
    name: "端砚黑漆（深色）",
    mode: "dark",
    family: "xuan",
    attributes: { "data-theme": "dark" },
    description: "东方深色预设：砚台黑漆底色与亮朱砂主色，适合夜间阅读与沉浸式展示。",
  },
];

/** 读取 CSS 中第一个规则块的选择器与自定义属性声明 */
function parseFirstRule(css: string): { selectors: string[]; variables: Record<string, string> } {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const open = withoutComments.indexOf("{");
  const selectors = withoutComments
    .slice(0, open)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  let depth = 0;
  let end = open;
  for (let i = open; i < withoutComments.length; i++) {
    const ch = withoutComments[i];
    if (ch === "{") depth++;
    if (ch === "}") {
      depth--;
      if (depth === 0) {
        end = i;
        break;
      }
    }
  }
  return { selectors, variables: parseDeclarations(withoutComments.slice(open + 1, end)) };
}

function parseDeclarations(body: string): Record<string, string> {
  const variables: Record<string, string> = {};
  let depth = 0;
  let current = "";
  const flush = () => {
    const decl = current.trim();
    current = "";
    const match = decl.match(/^(--[\w-]+)\s*:\s*([\s\S]+)$/);
    if (match) variables[match[1]] = match[2].replace(/\s+/g, " ").trim();
  };
  for (const ch of body) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === ";" && depth === 0) flush();
    else current += ch;
  }
  flush();
  return variables;
}

function parseRuleBySelector(css: string, selector: string): Record<string, string> {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const start = withoutComments.indexOf(selector);
  if (start < 0) return {};
  const open = withoutComments.indexOf("{", start);
  const close = withoutComments.indexOf("}", open);
  return parseDeclarations(withoutComments.slice(open + 1, close));
}

const TOPIC_BY_HEADING: Array<{ match: RegExp; id: string }> = [
  { match: /文案/, id: "copy" },
  { match: /产品与设计原则/, id: "principles" },
  { match: /视觉与材质/, id: "visual" },
  { match: /动效/, id: "motion" },
  { match: /反模式/, id: "anti-patterns" },
  { match: /无障碍/, id: "a11y" },
  { match: /组件工程契约/, id: "engineering" },
  { match: /测试与校验/, id: "quality" },
  { match: /迭代执行/, id: "workflow" },
  { match: /踩过的坑/, id: "pitfalls" },
  { match: /路由导航与内容口径/, id: "content" },
  // id 沿用 reference，MCP 的主题枚举认这个名字
  { match: /状态表达/, id: "reference" },
];

/** 去掉 `<!-- 内部 -->` 到 `<!-- /内部 -->` 之间的段落：只给本仓库看，不进对外清单 */
export function publishableRules(markdown: string): string {
  return markdown.replace(/<!-- 内部 -->[\s\S]*?<!-- \/内部 -->\n*/g, "");
}

/** 规范正文在 docs/规范，按文件名顺序拼回二级标题，供设计规范清单拆分。 */
export async function readDesignChapters(root: string): Promise<string> {
  const dir = path.join(root, "docs/规范");
  const files = (await fs.readdir(dir)).filter((name) => /^\d{2}-.+\.md$/.test(name)).sort();
  const bodies = await Promise.all(files.map((name) => fs.readFile(path.join(dir, name), "utf8")));
  return bodies.map((body) => publishableRules(body).replace(/^# /, "## ")).join("\n\n");
}

function splitMarkdownSections(markdown: string): Array<{ id: string; title: string; content: string }> {
  const sections: Array<{ id: string; title: string; content: string }> = [];
  const parts = markdown.split(/^## /m).slice(1);
  for (const part of parts) {
    const newline = part.indexOf("\n");
    const title = part.slice(0, newline).trim();
    const content = part.slice(newline + 1).trim();
    const topic = TOPIC_BY_HEADING.find((t) => t.match.test(title));
    sections.push({ id: topic?.id ?? `section-${sections.length + 1}`, title, content });
  }
  return sections;
}

export async function writeAgentManifests(root: string, outDir: string, siteUrl: string): Promise<void> {
  const tokensCss = await fs.readFile(path.join(root, "src/styles/tokens.css"), "utf8");

  const themes = await Promise.all(
    PRESETS.map(async (preset) => {
      const css = await fs.readFile(path.join(root, preset.file), "utf8");
      const { selectors, variables } = parseFirstRule(css);
      return {
        id: preset.id,
        name: preset.name,
        family: preset.family,
        mode: preset.mode,
        description: preset.description,
        activation: {
          attributes: preset.attributes,
          html: `<html ${Object.entries(preset.attributes)
            .map(([k, v]) => `${k}="${v}"`)
            .join(" ")}>`,
          selectors,
        },
        keyColors: {
          canvas: variables["--bg-canvas"],
          surface: variables["--bg-surface"],
          foreground: variables["--fg-primary"],
          accent: variables["--accent"],
        },
        variables,
      };
    })
  );

  const defaultDensity = parseRuleBySelector(tokensCss, ":root {");
  const densityKeys = Object.keys(defaultDensity).filter((k) =>
    /^--(control-h-|density-|leading-density)/.test(k)
  );
  const densities = [
    { id: "compact", name: "紧凑", description: "表格、中后台与信息密集界面", attribute: 'data-density="compact"' },
    { id: "default", name: "标准", description: "默认密度", attribute: null },
    { id: "comfortable", name: "宽松", description: "阅读型页面与触屏优先界面", attribute: 'data-density="comfortable"' },
  ].map((d) => ({
    ...d,
    variables:
      d.id === "default"
        ? Object.fromEntries(densityKeys.map((k) => [k, defaultDensity[k]]))
        : parseRuleBySelector(tokensCss, `[data-density="${d.id}"]`),
  }));

  const presetsJson = {
    name: "linyi-ui",
    homepage: siteUrl,
    install: `npx shadcn@latest add ${siteUrl}/r/linyi-theme.json`,
    usage:
      "安装主题样式包后在入口样式中引入 styles/linyi-theme.css；在 <html> 上设置 data-theme（light / dark，站点里也写作 paper / obsidian）切换浅色东方素宣与深色端砚黑漆。data-density 用于表格或工作区等局部容器，不作为全站开关。",
    themes,
    densities,
  };
  await fs.writeFile(path.join(outDir, "presets.json"), JSON.stringify(presetsJson, null, 2) + "\n", "utf8");

  const principles = await readDesignChapters(root);
  const agentsGuide = await fs.readFile(path.join(root, "public/AGENTS.md"), "utf8");
  const themeBlock = tokensCss.slice(tokensCss.indexOf("@theme inline"), tokensCss.indexOf("}", tokensCss.indexOf("@theme inline")));
  const colorUtilities = Array.from(themeBlock.matchAll(/--color-([\w-]+)\s*:/g)).map((m) => m[1]);
  const radiusUtilities = Array.from(themeBlock.matchAll(/--radius-([\w-]+)\s*:/g)).map((m) => `rounded-${m[1]}`);

  const designRules = {
    name: "linyi-ui",
    homepage: siteUrl,
    source: "docs/规范",
    topics: [
      ...splitMarkdownSections(principles),
      {
        id: "tokens",
        title: "样式变量与语义工具类约束",
        content: [
          "- 颜色只使用语义变量与对应 Tailwind 工具类，禁止在组件中写死裸 `#hex` 色值；器物材质常量通过可覆盖的 `--oriental-*` 变量提供默认值。",
          `- 语义颜色工具类（可用于 bg- / text- / border- / ring- / fill- / stroke- 前缀）：${colorUtilities.join("、")}`,
          `- 同心圆角工具类：${radiusUtilities.join("、")}（外容器 panel 20px，内嵌槽 well 12px）。`,
          "- 控件高度：h-control-sm / h-control-md / h-control-lg，随 data-density 自动缩放；卡片与单元格留白使用 p-density-card、px-density-cell-x、py-density-cell-y、gap-density-gap。",
          "- 图表颜色使用 --chart-1 至 --chart-8（工具类 bg-chart-1 等），不得自行引入高饱和色板。",
          "- 浮层层级：--z-modal 60 < --z-popover 80 < --z-tooltip 90 < --z-toast 100，弹窗内的下拉与气泡不会被遮挡。",
        ].join("\n"),
      },
      { id: "agents", title: "编码代理接入说明（AGENTS.md）", content: agentsGuide.trim() },
    ],
  };
  await fs.writeFile(
    path.join(outDir, "design-rules.json"),
    JSON.stringify(designRules, null, 2) + "\n",
    "utf8"
  );
}
