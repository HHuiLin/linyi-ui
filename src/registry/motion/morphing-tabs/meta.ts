import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "morphing-tabs",
  section: "motion",
  code: "M.66",
  name: "连体标签页",
  summary: "浏览器式标签，选中的那个和下面的面板长成一块；能拖动或用键盘排序，能关闭，宽度不够时横向滚动。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "wide",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "linyi-theme"],
  params: [{ key: "closable", label: "可关闭", type: "toggle", defaultValue: true }],
  specs: [
    {
      label: "连成一块",
      content: "选中标签背后的形状每帧按位置算出路径，底部两侧用内凹圆角接到面板顶边，切换时整块滑过去。面板内容从切换方向轻移进来。",
    },
    {
      label: "拖动与键盘排序",
      content: "移动超过 5px 才算拖动，位置用运动值跟手，只在越过槽位时更新一次。触屏先按住一会儿再拖，不和横向滚动抢手势。Alt 加方向键也能挪，结束后报一次新顺序并播报位置。",
    },
    {
      label: "关闭与焦点",
      content: "Delete 或 Backspace 关闭聚焦的标签，选中顺延到邻近的一个，焦点跟过去。只有选中的标签在 Tab 顺序里，方向键、Home、End 切换。减弱动效时形状直接到位、内容只淡入淡出。",
    },
  ],
};
