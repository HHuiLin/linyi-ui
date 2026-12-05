import { CATALOG_ITEMS } from "@/data/catalog";
import { PAGES } from "@/data/pages";
import { TEMPLATES } from "@/data/templates";

export interface ProStats {
  /** Pro 区块数 */
  blocks: number;
  /** 完整单页套数 */
  pages: number;
  /** 整站模板套数 */
  templates: number;
  /** 免费组件数 */
  free: number;
}

/** `/pro` 页上的数字，全部从数据文件算 */
export function getProStats(): ProStats {
  return {
    blocks: CATALOG_ITEMS.filter((item) => item.section === "blocks" && item.tier === "pro").length,
    pages: PAGES.length,
    templates: TEMPLATES.length,
    free: CATALOG_ITEMS.filter((item) => item.tier === "free").length,
  };
}

/** 首屏三条卖点，说法和 PricingFaq 一致，不新增承诺 */
export const PRO_HERO_POINTS: readonly string[] = [
  "源码写进你的项目，可以自由修改",
  "区块与整页可一次买断，含后续更新",
  "未购买也能看全部预览",
];

/** 交付方式四格 */
export const PRO_DELIVERY: readonly { title: string; desc: string }[] = [
  { title: "源码交付", desc: "shadcn CLI 把源码写进你的仓库，改样式和状态都直接改文件。" },
  { title: "浅色与深色", desc: "同一套令牌切换两种表面，换品牌色只改变量。" },
  { title: "代理可查询", desc: "llms.txt 和 MCP 列出全部条目，编码代理能按名字找到要装的区块。" },
  { title: "键盘与读屏", desc: "每个区块的演示都跑过自动无障碍检查，按钮和控件的读屏名字随源码交付。" },
];
