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
