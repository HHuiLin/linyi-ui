import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "wheel-picker",
  section: "motion",
  code: "M.50",
  name: "滚轮选择",
  summary: "选项排成圆柱，拨动或滚动后靠惯性停在最近的一行。",
  tier: "free",
  since: "2026-12-02",
  stageWidth: "card",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "sound", "linyi-theme"],
  params: [{ key: "sound", label: "刻度音", type: "toggle", defaultValue: false }],
  specs: [
    {
      label: "惯性与吸附",
      content: "松手后按离开速度滑行，再停到最近一行。滚轮连续拨动，停稳后再吸附。",
    },
    {
      label: "不逐帧重渲染",
      content: "拖拽位置记在引用里，每一帧只改圆柱的旋转。换行时才更新选中值。",
    },
    {
      label: "键盘与减弱动效",
      content: "上下方向键逐行移动，Home 与 End 跳到两端。减弱动效时改成平铺列表，点选即中。",
    },
  ],
};
