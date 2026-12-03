import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "feature-bento",
  section: "blocks",
  code: "B.14",
  name: "特性网格区块",
  summary: "5 格非对称 Bento 特性展示网格，内置 CLI 命令槽与实时双主题变量切换卡片。",
  tier: "pro",
  since: "2026-11-27",
  blockCategory: "marketing",
  stageWidth: "wide",
  dependencies: ["lucide-react"],
  registryDependencies: [],
  specs: [
    { label: "非对称 12 列网格", content: "首行 7:5 展示 CLI 与交互变量卡，次行三等分呈现核心架构项。" },
    { label: "内联主题切换", content: "右上卡片可独立切换暖宣纸与暖曜石色块，直观看清 Token 对比。" },
    { label: "克制线框层级", content: "统一使用 20px 外圆角与 1px 描边，不堆叠重阴影。" },
  ],
};
