import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "liquid-switch",
  section: "motion",
  code: "M.23",
  name: "液态弹性开关",
  summary: "按压横向延展的液态拨动开关。",
  tier: "free",
  dependencies: [],
  registryDependencies: [],
  specs: [
    {
      label: "液态延展",
      content: "按压瞬间滑块横向拉长形变，松手后沿弹性贝塞尔曲线回弹至目标端点。",
    },
    {
      label: "完整语义",
      content: "使用原生 button[role=switch] 与 aria-checked，支持受控、非受控与禁用态。",
    },
    {
      label: "双尺寸规格",
      content: "提供 sm 与 md 两种比例，直接适配设置行与紧凑工具条场景。",
    },
  ],
};
