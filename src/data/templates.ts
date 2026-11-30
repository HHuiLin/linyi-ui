import { PRICES } from "@/data/pricing";

export interface TemplateItem {
  slug: "ai-landing" | "agent-studio" | "saas-console" | "oriental-atelier";
  code: string;
  name: string;
  summary: string;
  demoHost: string;
  price: number;
  includedIn: string[];
  sections: string[];
  stack: string[];
}

export const TEMPLATES: readonly TemplateItem[] = [
  {
    slug: "ai-landing",
    code: "T.01",
    name: "AI 产品官网",
    summary: "包含双栏产品首屏、特性网格、用户反馈墙、双栏定价与版本更新日志的完整营销站点。",
    demoHost: "linyiui.cn/templates/ai-landing",
    price: PRICES.template,
    includedIn: ["UI 与区块版（买断）", "Pro 全量合集"],
    sections: ["双栏首屏", "特性网格", "用户反馈", "双栏定价", "更新日志"],
    stack: ["Next.js 15", "Tailwind v4", "Base UI", "Motion"],
  },
  {
    slug: "agent-studio",
    code: "T.02",
    name: "AI 代理工作台",
    summary: "集成会话侧栏、推理过程树、模型参数切换、产物分屏与知识库检索面板的代理应用界面。",
    demoHost: "linyiui.cn/templates/agent-studio",
    price: PRICES.template,
    includedIn: ["AI 代理套件", "Pro 全量合集"],
    sections: ["会话列表", "推理过程树", "模型切换器", "产物分屏", "知识库检索"],
    stack: ["Next.js 15", "Tailwind v4", "Base UI", "Motion"],
  },
  {
    slug: "saas-console",
    code: "T.03",
    name: "SaaS 数据控制台",
    summary: "包含侧边导航、Bento 指标大屏、多代理任务看板、工作区设置与认证面板的后台模板。",
    demoHost: "linyiui.cn/templates/saas-console",
    price: PRICES.template,
    includedIn: ["UI 与区块版（买断）", "Pro 全量合集"],
    sections: ["指标大屏", "任务看板", "工作区设置", "认证面板"],
    stack: ["Next.js 15", "Tailwind v4", "Base UI", "Motion"],
  },
  {
    slug: "oriental-atelier",
    code: "T.04",
    name: "东方器物品牌官网",
    summary: "融合宋画烟岚首屏、宋代名窑釉面、苏作园林花窗、清宫多宝格展柜、大漆玉器与历代色谱工坊的品牌展示站点。",
    demoHost: "linyiui.cn/templates/oriental-atelier",
    price: PRICES.template,
    includedIn: ["东方雅集套件", "Pro 全量合集"],
    sections: ["烟岚首屏", "名窑釉面", "园林花窗", "多宝格展柜", "漆艺典藏", "朝代色谱"],
    stack: ["Next.js 15", "Tailwind v4", "Base UI", "Motion"],
  },
];

export function getTemplateBySlug(slug: string): TemplateItem | undefined {
  return TEMPLATES.find((t) => t.slug === slug);
}
