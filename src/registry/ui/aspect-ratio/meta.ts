import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "aspect-ratio",
  section: "ui",
  code: "U.51",
  name: "比例容器",
  summary: "按宽高比给图片和视频留出位置，换比例时外框可以平滑变形，图片跟着裁切。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["@base-ui/react", "class-variance-authority", "lucide-react", "motion"],
  registryDependencies: ["cn", "motion", "linyi-theme"],
  params: [{ key: "animated", label: "换比例时变形", type: "toggle", defaultValue: true }],
  specs: [
    {
      label: "只锁比例",
      content: "用 CSS aspect-ratio 锁住宽高比，内容随便换。比例写错时按 1:1 显示并在开发时提示，不会让页面报错。",
    },
    {
      label: "只在换比例时变形",
      content: "布局动画只跟比例值走，父级变宽变窄不会触发。图片保持自身比例，跟外框一起变。",
    },
    {
      label: "图片状态",
      content: "AspectRatioImage 按 cover 铺满。加载中露出底色，失败时显示占位和说明。可用 render 换外层标签。",
    },
  ],
};
