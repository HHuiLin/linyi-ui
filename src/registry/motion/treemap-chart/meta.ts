import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "treemap-chart",
  section: "motion",
  code: "M.89",
  name: "矩形树图",
  summary: "按值成比例铺满的矩形树图，点击分组从原位置撑开下钻，面包屑返回，方向键在瓦片间游走。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["motion", "lucide-react"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  specs: [
    {
      label: "保序切分",
      content: "按输入顺序二分切开，沿长边分配面积，相邻数据在画面上也相邻；分组自动汇总子节点，太小的瓦片只留色块不写字。",
    },
    {
      label: "原位撑开下钻",
      content: "点击分组时下一层从被点瓦片的位置撑满画布，面包屑记录路径，Escape 或退格返回上一层；下层沿用分组颜色并按顺序变浅。",
    },
    {
      label: "方向键游走",
      content: "整张图只占一个 Tab 停靠点，方向键移到该方向上最近的瓦片，回车下钻。下钻后读屏播报所在分组和项数。",
    },
  ],
};
