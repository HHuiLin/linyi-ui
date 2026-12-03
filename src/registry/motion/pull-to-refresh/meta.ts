import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "pull-to-refresh",
  section: "motion",
  code: "M.52",
  name: "下拉刷新",
  summary: "在列表顶部继续下拉，超过一段距离后松手重新加载。",
  tier: "free",
  since: "2026-12-02",
  stageWidth: "narrow",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "linyi-theme"],
  params: [
    {
      key: "threshold",
      label: "触发距离",
      type: "range",
      min: 48,
      max: 120,
      step: 4,
      unit: "px",
      defaultValue: 76,
    },
  ],
  specs: [
    {
      label: "阻尼下拉",
      content: "只在已经滚到顶部时接管下拉。拉得越远越沉，到阈值后提示松开。位移直接写在运动值上。",
    },
    {
      label: "等待加载",
      content: "onRefresh 返回承诺时，指示保持到结束再收回。外部 refreshing 也可以把指示按住。",
    },
    {
      label: "键盘与减弱动效",
      content: "顶部有刷新按钮，回车即可重新加载。减弱动效时内容不再跟着下拉移动，指示只改变透明度。",
    },
  ],
};
