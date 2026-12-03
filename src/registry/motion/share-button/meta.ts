import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "share-button",
  section: "motion",
  code: "M.78",
  name: "分享按钮",
  summary: "主按钮旋成关闭号，动作气泡沿圆弧错峰扇出并避让显示名称，选中打勾后自动收回。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  params: [
    {
      key: "arcDirection",
      label: "展开方向",
      type: "select",
      options: [
        { value: "up", label: "向上扇出" },
        { value: "down", label: "向下扇出" },
      ],
      defaultValue: "up",
    },
  ],
  specs: [
    {
      label: "圆弧扇出",
      content: "点击主按钮后图标旋转 90 度切为关闭，分享气泡按错峰弹簧沿上方或下方圆弧落位，收起时逆序更快飞回中心并禁用途中点击。",
    },
    {
      label: "避让浮名与闭环",
      content: "悬停或键盘聚焦的气泡抬升置顶，名称胶囊按水平方位落在外侧不遮挡邻居；动作执行成功后翻成对勾并停留片刻再整组收回。",
    },
    {
      label: "键盘与多端",
      content: "仅键盘展开时将焦点移入首个气泡，支持左右键循环与 Home/End 跳转，按 Escape 收起并归还焦点；触屏点击直接触发动作。",
    },
  ],
};
