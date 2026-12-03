import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "data-table",
  section: "blocks",
  code: "B.20",
  name: "数据表格",
  summary: "强类型列定义数据表格，内置列排序、搜索、分面筛选、行多选批量栏、列显隐、分页、骨架态与双密度切换。",
  tier: "pro",
  since: "2026-11-27",
  blockCategory: "saas",
  stageWidth: "wide",
  dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react"],
  registryDependencies: ["cn", "linyi-theme"],
  params: [
    {
      key: "density",
      label: "信息密度",
      type: "select",
      options: [
        { value: "default", label: "标准密度" },
        { value: "compact", label: "紧凑密度" },
      ],
      defaultValue: "default",
    },
    {
      key: "loading",
      label: "骨架加载态",
      type: "toggle",
      defaultValue: false,
    },
  ],
  specs: [
    {
      label: "强类型列契约",
      content: "通过泛型 DataTableColumn<TData> 定义字段读取、自定义渲染、排序比较器、数字等宽对齐与默认隐藏状态。",
    },
    {
      label: "完整中后台交互",
      content: "集成搜索过滤、多维分面筛选计数、全选/半选批量操作栏、列显隐开关、分页器与骨架/空态回退。",
    },
    {
      label: "双密度与窄屏适配",
      content: "直接消费 data-density 密度变量切换紧凑与标准行高；窄屏下容器支持安全横向滚动与工具栏自动折行。",
    },
  ],
};
