import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "pagination",
  section: "motion",
  code: "M.15",
  name: "动态分页器",
  summary: "等宽数字页码配液态玻璃激活态指示。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["motion", "lucide-react"],
  registryDependencies: [],
  specs: [
    {
      label: "液态激活态",
      content: "当前页通过 layoutId 驱动强调色胶囊在页码之间弹性滑移，等宽数字不产生宽度抖动。",
    },
    {
      label: "智能省略",
      content: "依据 totalPages 与 siblingCount 自动折叠中间页码，在多页场景保持紧凑布局。",
    },
    {
      label: "边界禁用",
      content: "首末页自动禁用上一页与下一页按钮，并在当前页标注 aria-current=page。",
    },
  ],
};
