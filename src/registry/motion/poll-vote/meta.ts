import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "poll-vote",
  section: "motion",
  code: "M.84",
  name: "快捷投票",
  summary: "单选投票卡点击即出结果，选中行比例条领跑波浪展开，占比与总票数连续计数。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "narrow",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch", "sound", "linyi-theme"],
  params: [
    { key: "allowChange", label: "允许改投", type: "toggle", defaultValue: true },
    { key: "allowClear", label: "再点撤销", type: "toggle", defaultValue: false },
  ],
  specs: [
    {
      label: "领跑波浪与同步改投",
      content: "首次点击选项后该行圆环填满画勾且比例条率先展开，其余行依次波浪跟进；改投他项时全组比例条与占比同步平滑过渡，清零时快退归零。",
    },
    {
      label: "仅缩放零重排",
      content: "所有底条均通过 scaleX 左对齐展开而不改动宽度布局，右侧整数百分比与底部总票数同步连续计数，零票场景安全避免异常值。",
    },
    {
      label: "键盘导航与防误触",
      content: "支持上下方向键与 Home/End 在选项间移动焦点，投票后动态更新可读占比与状态播报，接入点按守卫与减弱动效回退。",
    },
  ],
};
