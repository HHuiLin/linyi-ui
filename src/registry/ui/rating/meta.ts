import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "rating",
  section: "ui",
  code: "U.41",
  name: "星级评分",
  summary: "可选半星的评分控件，悬停预览分值，方向键与数字键都能改分，每次改分带一声轻触音效。",
  tier: "free",
  since: "2026-12-01",
  stageWidth: "narrow",
  dependencies: ["class-variance-authority", "lucide-react"],
  registryDependencies: [],
  params: [
    { key: "allowHalf", label: "半星", type: "toggle", defaultValue: true },
    {
      key: "size",
      label: "尺寸",
      type: "select",
      options: [
        { value: "sm", label: "小" },
        { value: "md", label: "中" },
        { value: "lg", label: "大" },
      ],
      defaultValue: "md",
    },
    {
      key: "tone",
      label: "填充色",
      type: "select",
      options: [
        { value: "warning", label: "琥珀" },
        { value: "accent", label: "强调色" },
        { value: "ink", label: "墨色" },
      ],
      defaultValue: "warning",
    },
    { key: "readOnly", label: "只读", type: "toggle", defaultValue: false },
  ],
  specs: [
    {
      label: "键盘与读屏",
      content: "整体是一个 role=slider，方向键按半星或整星步进，Home/End 到两端，数字键直接给分，读屏读出「几星，满分几星」。",
    },
    {
      label: "半星绘制",
      content: "每颗星叠两层图标，上层用 clipPath 裁出填充比例，不改宽度；悬停只在跨过半格时更新状态。",
    },
    {
      label: "可替换",
      content: "icon 可换成任意图标组件，tone 切换填充色，getValueText 自定义读屏文字。",
    },
  ],
};
