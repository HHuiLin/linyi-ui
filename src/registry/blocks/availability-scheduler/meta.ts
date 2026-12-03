import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "availability-scheduler",
  section: "blocks",
  code: "B.47",
  name: "每周可约时段",
  summary: "按天设置每周可以被约的时间，一天可以几段，可以复制到其他天，在时间轴上拖动直接画出一段。",
  tier: "free",
  since: "2026-12-03",
  blockCategory: "saas",
  stageWidth: "wide",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "touch", "linyi-theme"],
  params: [
    {
      key: "step",
      label: "时间间隔",
      type: "select",
      options: [
        { value: "15", label: "15 分钟" },
        { value: "30", label: "30 分钟" },
        { value: "60", label: "1 小时" },
      ],
      defaultValue: "30",
    },
  ],
  specs: [
    {
      label: "每天开关与多段",
      content: "每天一个开关，开着时列出时间段，关上显示不可约；添加、删除时间段时新段带虚化进来，其余段补位，合计小时数上卷。",
    },
    {
      label: "只给合法时间",
      content: "时间下拉只列合法值，改了一端另一端挪到相邻合法值；两段重叠时标红并写原因，改好之前不回调。复制菜单可以选几天或每天。",
    },
    {
      label: "时间轴拖动画段",
      content: "每天右侧一条 24 小时时间轴，拖动时预览块直接跟手，按间隔吸附，松手和已有时段重叠时自动合并。触屏横向起手才画，竖滑照常滚动。",
    },
  ],
};
