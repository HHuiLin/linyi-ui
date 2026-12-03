import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "morphing-text",
  section: "motion",
  code: "M.28",
  name: "字符变形文本",
  summary: "基于字符级共享 layoutId 的丝滑变形文本，相同字母平滑滑行归位，常用于状态与动词切换。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "sound"],
  params: [
    {
      key: "autoPlay",
      label: "自动轮播",
      type: "toggle",
      defaultValue: false,
    },
  ],
  specs: [
    {
      label: "字符级共享布局",
      content: "为重复字母分配递增键位（如 e-1、e-2），通过 layoutId 让共享字符平滑滑行至新位置。",
    },
    {
      label: "低质量弹簧收尾",
      content: "新旧字符进出使用 SPRING_SNAPPY 与 popLayout 模式，避免切换时产生整行跳动。",
    },
    {
      label: "状态词条交互",
      content: "支持手动点击切换或定时轮播，适用于按钮状态词、标题动态词与加载文案。",
    },
  ],
};
