import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "copy-button",
  section: "motion",
  code: "M.54",
  name: "复制按钮",
  summary: "把文字写入剪贴板，图标收成对勾，停一会儿再回到原样。",
  tier: "free",
  since: "2026-12-02",
  stageWidth: "narrow",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "linyi-theme"],
  params: [{ key: "showLabel", label: "显示文字", type: "toggle", defaultValue: true }],
  specs: [
    {
      label: "收成对勾",
      content: "点下去之后复制图标让开，对勾沿描边画出。剪贴板写不进去时保持原样，也不会报已复制。",
    },
    {
      label: "可以再来一次",
      content: "对勾停住 timeout 毫秒后回到复制图标。再点一次会重新复制，并把对勾再画一遍。",
    },
    {
      label: "减弱动效",
      content: "系统要求减少动态效果时，两个图标直接交叉换成最终样子，不再缩放，对勾也不再描边。",
    },
  ],
};
