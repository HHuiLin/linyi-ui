import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "spinner",
  section: "ui",
  code: "U.49",
  name: "加载指示",
  summary: "单独放一个转圈。放进按钮时不另占一行，减弱动效时停住。",
  tier: "free",
  since: "2026-12-02",
  stageWidth: "narrow",
  dependencies: ["class-variance-authority", "lucide-react"],
  registryDependencies: ["cn", "linyi-theme"],
  params: [
    {
      key: "variant",
      label: "节奏形态",
      type: "select",
      options: [
        { value: "ring", label: "圆环旋转" },
        { value: "dots", label: "三点跳动" },
        { value: "bars", label: "柱形律动" },
        { value: "pulse", label: "呼吸波纹" },
      ],
      defaultValue: "ring",
    },
    { key: "decorative", label: "只做装饰", type: "toggle", defaultValue: false },
  ],
  specs: [
    {
      label: "状态",
      content: "默认 role=status，读作「正在加载」。文案可以用 label 换掉。",
    },
    {
      label: "放进按钮",
      content: "作为图标放进已有文字的按钮时，设 decorative，读屏只念按钮上的字。",
    },
    {
      label: "减弱动效",
      content: "系统开启减少动态效果时停止旋转，图形还留在原处。",
    },
  ],
};
