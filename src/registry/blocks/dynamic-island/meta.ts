import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "dynamic-island",
  section: "blocks",
  code: "B.04",
  name: "灵动岛状态条",
  summary: "点击在紧凑胶囊与展开控制面板间平滑形变。",
  tier: "pro",
  since: "2026-11-27",
  blockCategory: "saas",
  stageWidth: "wide",
  featuredHome: true,
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  params: [
    {
      key: "mode",
      label: "模式",
      type: "select",
      options: [
        { value: "build", label: "构建任务" },
        { value: "audio", label: "音频播放" },
        { value: "sync", label: "云端同步" },
      ],
      defaultValue: "build",
    },
  ],
  specs: [
    {
      label: "多场景形态",
      content: "支持构建任务、音频播放与云端同步 3 种状态模板，实时呈现进度与控制按钮。",
    },
    {
      label: "物理弹簧形变",
      content: "在紧凑胶囊与展开面板间通过 SPRING_SMOOTH 连续形变，兼顾圆角与内容渐入节奏。",
    },
    {
      label: "键盘可访问性",
      content: "展开开关与内部控制按钮解耦排布，支持 Tab 聚焦与回车操作且无按钮嵌套冲突。",
    },
  ],
};
