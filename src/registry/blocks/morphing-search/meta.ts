import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "morphing-search",
  section: "blocks",
  code: "B.43",
  name: "形变搜索",
  summary: "搜索框或放大镜图标原地长成带分组结果的面板，选中一条就收回去。",
  tier: "free",
  since: "2026-12-03",
  blockCategory: "saas",
  stageWidth: "wide",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "touch", "linyi-theme"],
  specs: [
    {
      label: "从触发器长出",
      content: "外壳从搜索框或图标的位置长成面板，放大镜跟着外壳一起移动；收起时内容先离场，外壳再缩回原处。",
    },
    {
      label: "分组与最近搜索",
      content: "结果按分组列出、命中的字高亮；空查询时先列最近搜索。高亮底在行间滑动，上下键循环，回车打开。",
    },
    {
      label: "快捷键与焦点",
      content: "不在输入框里时按 / 打开；打开后锁焦点，Esc 先清空查询、再关闭，焦点回到触发器。减弱动效时面板直接淡入。",
    },
  ],
};
