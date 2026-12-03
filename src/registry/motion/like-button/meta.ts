import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "like-button",
  section: "motion",
  code: "M.71",
  name: "点赞按钮",
  summary: "点下时心形先压低再弹起，圆环与八点火花散开，数字同步向上滚动。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "narrow",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  params: [
    { key: "showCount", label: "显示计数", type: "toggle", defaultValue: true },
  ],
  specs: [
    {
      label: "心形绽开",
      content: "点赞瞬间心形下压再回弹，实心层由中心偏下向外圆弧裁切绽开，同步抛出扩张光环与八颗远近错落的圆点火花；取消时更快向心收回。",
    },
    {
      label: "按位滚数",
      content: "外部传入他人点赞数，已赞时自动加一并按增减方向逐位滚动，可选英文或中文大数缩写，等宽数字避免按钮抖动。",
    },
    {
      label: "防误触与无障碍",
      content: "接入触屏点按守卫，竖向滑过不误赞不发声；按钮名称保持稳定，由 aria-pressed 表达状态，减弱动效时直接切换。",
    },
  ],
};
