import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "text-scramble",
  section: "motion",
  code: "M.35",
  name: "字符解码",
  summary: "文字先变成随机字符，再从左到右逐个落定，适合版本号、口令和终端风格的标题。",
  tier: "free",
  since: "2026-12-01",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  params: [
    {
      key: "trigger",
      label: "触发方式",
      type: "select",
      options: [
        { value: "hover", label: "悬停" },
        { value: "mount", label: "挂载时" },
        { value: "manual", label: "手动" },
      ],
      defaultValue: "hover",
    },
    { key: "duration", label: "时长", type: "range", min: 300, max: 2000, step: 100, unit: "ms", defaultValue: 800 },
  ],
  specs: [
    {
      label: "不逐帧渲染",
      content: "requestAnimationFrame 中直接写 textContent，React 只渲染一次；卸载或重新触发时取消上一帧。",
    },
    {
      label: "宽度稳定",
      content: "底层放一份不可见的原文占位，随机字符叠在上面，等宽数字字体下不会左右抖动。",
    },
    {
      label: "读屏与减弱动效",
      content: "读屏只读一份隐藏的原文，随机字符对读屏不可见；开启减弱动效时直接显示原文并回调 onScrambleComplete。",
    },
  ],
};
