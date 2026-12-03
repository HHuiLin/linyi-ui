import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "project-folder",
  section: "blocks",
  code: "B.07",
  name: "项目文件夹",
  summary: "悬停展开内部预览卡片的立体文件夹组件。",
  tier: "pro",
  since: "2026-11-27",
  blockCategory: "saas",
  stageWidth: "wide",
  featuredHome: true,
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  specs: [
    {
      label: "扇形弹簧展开",
      content: "悬停、点击或键盘聚焦即可触发展开，内部 3 张文档卡片沿对称倾角错位弹出。",
    },
    {
      label: "卡片点选预览",
      content: "完整模式下支持直接点选展开的任意文档卡片，在下方联动呈现文件元信息与标签。",
    },
    {
      label: "参数化配置",
      content: "支持自定义文件夹名称、文件数量与内部卡片列表，兼顾紧凑卡片与完整工作台场景。",
    },
  ],
};
