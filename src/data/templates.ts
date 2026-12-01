import { PRICES } from "@/data/pricing";

export type TemplateSlug =
  | "ai-landing"
  | "agent-studio"
  | "saas-console"
  | "oriental-atelier"
  | "devtool-docs"
  | "ai-eval-hub"
  | "design-studio"
  | "oriental-commerce";

export interface TemplateItem {
  slug: TemplateSlug;
  code: string;
  name: string;
  summary: string;
  demoHost: string;
  price: number;
  includedIn: string[];
  sections: string[];
  stack: string[];
  blockSlugs: string[];
  fileTree: string[];
  setupSteps: string[];
}

export const TEMPLATES: readonly TemplateItem[] = [
  {
    slug: "ai-landing",
    code: "T.01",
    name: "AI 产品官网",
    summary: "包含双栏产品首屏、特性网格、用户反馈墙、双栏定价与版本更新日志的完整营销站点。",
    demoHost: "linyiui.cn/templates/ai-landing",
    price: PRICES.template,
    includedIn: ["Pro 全量含模板"],
    sections: ["双栏首屏", "特性网格", "用户反馈", "双栏定价", "更新日志"],
    stack: ["Next.js 15", "Tailwind v4", "Base UI", "Motion"],
    blockSlugs: ["hero-split", "feature-bento", "testimonials-wall", "dual-pricing", "changelog-feed"],
    fileTree: [
      "app/page.tsx",
      "components/linyi/hero-split.tsx",
      "components/linyi/feature-bento.tsx",
      "components/linyi/testimonials-wall.tsx",
      "components/linyi/dual-pricing.tsx",
      "components/linyi/changelog-feed.tsx",
    ],
    setupSteps: [
      "先安装 linyi-theme 样式包。",
      "再安装双栏首屏、特性网格、用户反馈、双栏定价和更新日志。",
      "在 app/page.tsx 按这个顺序排好。",
      "Pro 区块改用私有源，并配置 LINYI_PRO_TOKEN。",
    ],
  },
  {
    slug: "agent-studio",
    code: "T.02",
    name: "AI 代理工作台",
    summary: "集成会话侧栏、推理过程树、模型参数切换、产物分屏与知识库检索面板的代理应用界面。",
    demoHost: "linyiui.cn/templates/agent-studio",
    price: PRICES.template,
    includedIn: ["Pro 全量含模板"],
    sections: ["会话列表", "推理过程树", "模型切换器", "产物分屏", "知识库检索"],
    stack: ["Next.js 15", "Tailwind v4", "Base UI", "Motion"],
    blockSlugs: ["reasoning-tree", "model-selector", "artifact-split", "rag-panel", "prompt-library"],
    fileTree: [
      "app/page.tsx",
      "components/linyi/reasoning-tree.tsx",
      "components/linyi/model-selector.tsx",
      "components/linyi/artifact-split.tsx",
      "components/linyi/rag-panel.tsx",
      "components/linyi/prompt-library.tsx",
    ],
    setupSteps: [
      "先安装 linyi-theme 样式包。",
      "再安装推理过程树、模型切换、产物分屏、知识库检索和指令库。",
      "用左侧会话列表切换中间面板。",
      "这些组件目前都在免费目录里，按公开清单安装。",
    ],
  },
  {
    slug: "saas-console",
    code: "T.03",
    name: "SaaS 数据控制台",
    summary: "包含侧边导航、Bento 指标大屏、多代理任务看板、工作区设置与认证面板的后台模板。",
    demoHost: "linyiui.cn/templates/saas-console",
    price: PRICES.template,
    includedIn: ["Pro 全量含模板"],
    sections: ["指标大屏", "任务看板", "工作区设置", "认证面板"],
    stack: ["Next.js 15", "Tailwind v4", "Base UI", "Motion"],
    blockSlugs: ["bento-metrics", "agent-kanban", "settings-panel", "auth-card"],
    fileTree: [
      "app/page.tsx",
      "components/linyi/bento-metrics.tsx",
      "components/linyi/agent-kanban.tsx",
      "components/linyi/settings-panel.tsx",
      "components/linyi/auth-card.tsx",
    ],
    setupSteps: [
      "先安装 linyi-theme 样式包。",
      "再安装指标大屏、任务看板、工作区设置和认证面板。",
      "左侧导航切换四个视图。",
      "Pro 区块改用私有源，并配置 LINYI_PRO_TOKEN。",
    ],
  },
  {
    slug: "oriental-atelier",
    code: "T.04",
    name: "东方器物品牌官网",
    summary: "融合宋画烟岚首屏、宋代名窑釉面、苏作园林花窗、清宫多宝格展柜、大漆玉器与历代色谱工坊的品牌展示站点。",
    demoHost: "linyiui.cn/templates/oriental-atelier",
    price: PRICES.template,
    includedIn: ["Pro 全量含模板"],
    sections: ["烟岚首屏", "名窑釉面", "园林花窗", "多宝格展柜", "漆艺典藏", "朝代色谱"],
    stack: ["Next.js 15", "Tailwind v4", "Base UI", "Motion"],
    blockSlugs: [
      "song-mist-hero",
      "ru-kiln-surface",
      "lattice-aperture",
      "duobaoge-bento",
      "carved-lacquer-card",
      "jade-translucency-pad",
      "dynasty-palette-studio",
    ],
    fileTree: [
      "app/page.tsx",
      "components/linyi/song-mist-hero.tsx",
      "components/linyi/ru-kiln-surface.tsx",
      "components/linyi/lattice-aperture.tsx",
      "components/linyi/duobaoge-bento.tsx",
      "components/linyi/carved-lacquer-card.tsx",
      "components/linyi/dynasty-palette-studio.tsx",
    ],
    setupSteps: [
      "先安装 linyi-theme 样式包。",
      "再安装烟岚首屏、名窑釉面、花窗、多宝格、大漆卡和朝代色谱。",
      "按展陈顺序排进同一页。",
      "这些组件目前都在免费目录里，按公开清单安装。",
    ],
  },
  {
    slug: "devtool-docs",
    code: "T.05",
    name: "开发者工具与文档站",
    summary: "包含命令行首屏、多语言 SDK、接口调试与文档树、方案对比和更新记录的文档站。",
    demoHost: "linyiui.cn/templates/devtool-docs",
    price: PRICES.template,
    includedIn: ["Pro 全量含模板"],
    sections: ["命令行首屏", "多语言 SDK", "接口调试", "方案对比", "更新记录"],
    stack: ["Next.js 15", "Tailwind v4", "Base UI", "Motion"],
    blockSlugs: ["hero-interactive-terminal", "code-block", "tree-view", "comparison-table-block", "changelog-feed"],
    fileTree: [
      "app/page.tsx",
      "components/linyi/hero-interactive-terminal.tsx",
      "components/linyi/code-block.tsx",
      "components/linyi/tree-view.tsx",
      "components/linyi/comparison-table-block.tsx",
      "components/linyi/changelog-feed.tsx",
    ],
    setupSteps: [
      "先安装 linyi-theme 样式包。",
      "再安装命令行首屏、代码块、文档树、方案对比和更新记录。",
      "首屏按钮滚到 SDK 和接口调试。",
      "Pro 区块改用私有源，并配置 LINYI_PRO_TOKEN。",
    ],
  },
  {
    slug: "ai-eval-hub",
    code: "T.06",
    name: "AI 知识库与评测平台",
    summary: "用应用壳切换对话、知识库、评测矩阵、工作流画布和账单，数据与操作都留在各自区块里。",
    demoHost: "linyiui.cn/templates/ai-eval-hub",
    price: PRICES.template,
    includedIn: ["Pro 全量含模板"],
    sections: ["应用壳", "对话", "知识库", "评测矩阵", "工作流", "账单"],
    stack: ["Next.js 15", "Tailwind v4", "Base UI", "Motion"],
    blockSlugs: [
      "app-shell-sidebar",
      "agent-chat-shell",
      "knowledge-base-manager",
      "eval-benchmark-matrix",
      "workflow-node-canvas",
      "billing-subscription-block",
    ],
    fileTree: [
      "app/page.tsx",
      "components/linyi/app-shell-sidebar.tsx",
      "components/linyi/agent-chat-shell.tsx",
      "components/linyi/knowledge-base-manager.tsx",
      "components/linyi/eval-benchmark-matrix.tsx",
      "components/linyi/workflow-node-canvas.tsx",
      "components/linyi/billing-subscription-block.tsx",
    ],
    setupSteps: [
      "先安装 linyi-theme 样式包。",
      "再安装应用壳、对话壳、知识库、评测矩阵、工作流画布和账单。",
      "侧栏只切换当前视图，其余视图先不挂载。",
      "Pro 区块改用私有源，并配置 LINYI_PRO_TOKEN。",
    ],
  },
  {
    slug: "design-studio",
    code: "T.07",
    name: "作品集与设计工作室站",
    summary: "大标题首屏、按类别筛选的作品墙、点开后展开的案例、服务步骤、委托表单和页脚。",
    demoHost: "linyiui.cn/templates/design-studio",
    price: PRICES.template,
    includedIn: ["Pro 全量含模板"],
    sections: ["大标题首屏", "作品墙", "案例展开", "服务步骤", "委托表单", "页脚"],
    stack: ["Next.js 15", "Tailwind v4", "Base UI", "Motion"],
    blockSlugs: ["morphing-dialog", "site-footer-matrix"],
    fileTree: [
      "app/page.tsx",
      "components/linyi/morphing-dialog.tsx",
      "components/linyi/site-footer-matrix.tsx",
    ],
    setupSteps: [
      "先安装 linyi-theme 样式包。",
      "再安装变形弹层和多列页脚。",
      "作品按类别筛选，点开一张才展开案例。",
      "Pro 区块改用私有源，并配置 LINYI_PRO_TOKEN。",
    ],
  },
  {
    slug: "oriental-commerce",
    code: "T.08",
    name: "东方器物与茶室商店",
    summary: "卷轴开场、器物展陈墙、材质切换与规格碑、工序长卷，以及底部拉出的购物清单。",
    demoHost: "linyiui.cn/templates/oriental-commerce",
    price: PRICES.template,
    includedIn: ["Pro 全量含模板"],
    sections: ["卷轴开场", "器物展陈", "规格碑", "工序", "购物清单"],
    stack: ["Next.js 15", "Tailwind v4", "Base UI", "Motion"],
    blockSlugs: [
      "oriental-exhibition-hero",
      "artifact-collection-wall",
      "vertical-colophon",
      "craft-process-timeline",
      "drawer",
    ],
    fileTree: [
      "app/page.tsx",
      "components/linyi/oriental-exhibition-hero.tsx",
      "components/linyi/artifact-collection-wall.tsx",
      "components/linyi/vertical-colophon.tsx",
      "components/linyi/craft-process-timeline.tsx",
      "components/linyi/drawer.tsx",
    ],
    setupSteps: [
      "先安装 linyi-theme 样式包。",
      "再安装卷轴开场、展陈墙、题跋、工序长卷和抽屉。",
      "材质和规格写在器物详情里，清单从底部拉出。",
      "Pro 区块改用私有源，并配置 LINYI_PRO_TOKEN。",
    ],
  },
];

export function getTemplateBySlug(slug: string): TemplateItem | undefined {
  return TEMPLATES.find((t) => t.slug === slug);
}
