import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "drawer",
  section: "ui",
  code: "U.35",
  name: "手势底部抽屉",
  summary: "从底部滑出的多档位抽屉，拖动把手在 45% 与 90% 等高度间停靠，下拉超过阈值即关闭，适合移动端筛选与详情。",
  tier: "free",
  since: "2026-12-01",
  dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react", "motion"],
  registryDependencies: [],
  params: [
    {
      key: "lowSnap",
      label: "最低档位",
      type: "select",
      options: [
        { value: "0.35", label: "35%" },
        { value: "0.45", label: "45%" },
        { value: "0.6", label: "60%" },
      ],
      defaultValue: "0.45",
    },
    { key: "dismissible", label: "下拉关闭", type: "toggle", defaultValue: true },
  ],
  specs: [
    {
      label: "停靠档位",
      content: "snapPoints 按视口高度比例填写，支持受控 snapPoint；把手可点击或用上下方向键切换档位。",
    },
    {
      label: "拖拽直驱",
      content: "拖动时由 MotionValue 直接写 transform，不触发 React 重渲染；松手按位移与速度回弹或关闭。",
    },
    {
      label: "焦点与安全区",
      content: "复用 Base UI Dialog 的焦点陷阱与 Esc 关闭，底部操作栏按 safe-area-inset-bottom 留白。",
    },
  ],
};
