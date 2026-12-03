import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "infinite-masonry",
  section: "blocks",
  code: "B.46",
  name: "无限瀑布流",
  summary: "高度不一的卡片按宽度排成几列，只渲染视口附近的卡片，滚到底附近自动加载下一页。",
  tier: "free",
  since: "2026-12-03",
  blockCategory: "marketing",
  stageWidth: "wide",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "linyi-theme"],
  params: [
    {
      key: "failOnce",
      label: "演示一次加载失败",
      type: "toggle",
      defaultValue: false,
    },
  ],
  specs: [
    {
      label: "最短列优先",
      content: "按最小列宽和最大列数算出列数，每张卡先用估计高度、渲染后量出真实高度再排位；列数变化时卡片弹到新位置。",
    },
    {
      label: "只渲染看得见的",
      content: "滚动时每帧最多算一次可见区间，视口外的卡片卸载；正在聚焦的卡片不卸载。离末尾还剩几张就开始加载，出错暂停并给重试。",
    },
    {
      label: "进场与读屏",
      content: "首屏卡片不动画，后加载的按批错峰升起。流按数据顺序进 Tab 顺序，翻页键在卡片间移动，加载时礼貌播报。",
    },
  ],
};
