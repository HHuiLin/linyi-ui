import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "overflow-actions",
  section: "motion",
  code: "M.69",
  name: "更多操作栏",
  summary: "常用操作一直在，其余的点「更多」在同一条轨道里展开；容器变窄时常驻操作从末尾挪进更多。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["@base-ui/react", "lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "linyi-theme", "tooltip"],
  params: [
    { key: "autoCollapse", label: "按宽度收起", type: "toggle", defaultValue: true },
    {
      key: "size",
      label: "尺寸",
      type: "select",
      options: [
        { value: "md", label: "中" },
        { value: "sm", label: "小" },
      ],
      defaultValue: "md",
    },
  ],
  specs: [
    {
      label: "同一条轨道",
      content: "额外操作在轨道里展开，不弹浮层。展开区宽度用弹簧推到自然宽度，轨道跟着变宽；额外操作依次滑入，开关的「更多」和「关闭」对调。",
    },
    {
      label: "按宽度收起",
      content: "开启后用一份隐形副本量出每个操作的宽度，容器尺寸变化时由 ResizeObserver 重算，放不下的常驻操作从末尾挪进更多，变宽再挪回来。",
    },
    {
      label: "键盘与读屏",
      content: "开关带 aria-expanded 和 aria-controls，名字在显示与收起之间切换；收起时展开区 inert。Escape 收起并把焦点还给开关。纯图标操作悬停和聚焦时有提示。",
    },
  ],
};
