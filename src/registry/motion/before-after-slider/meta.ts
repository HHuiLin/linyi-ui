import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "before-after-slider",
  section: "motion",
  code: "M.04",
  name: "前后对比滑块",
  summary: "拖动分割手柄实时对比两种界面或图像状态。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["motion", "lucide-react"],
  registryDependencies: [],
  specs: [
    { label: "指针直拖", content: "基于 Pointer Capture 直接拖动分割线，无需嵌套外部 range 控件即可跟手响应。" },
    { label: "键盘完整", content: "手柄内置 role=slider 与 aria-valuenow，支持方向键 5% 步进、Shift+方向键 15% 与 Home / End。" },
    { label: "灵活插槽", content: "通过 before 与 after 插槽传入任意界面或图像，支持受控与非受控位置同步。" },
  ],
};
