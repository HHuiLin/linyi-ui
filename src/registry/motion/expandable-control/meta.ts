import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "expandable-control",
  section: "motion",
  code: "M.64",
  name: "展开控件",
  summary: "圆形图标按钮点开伸出文字说明，或标签点开露出移除之类的尾部操作，外框始终是同一块。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "linyi-theme"],
  params: [{ key: "collapseOnAction", label: "操作后收起", type: "toggle", defaultValue: true }],
  specs: [
    {
      label: "两种形态",
      content: "按钮形态是图标按钮伸出文字，读屏名称一直是这段文字；标签形态是文字伸出尾部操作。两种共用展开状态和弹簧，受控与非受控都支持。",
    },
    {
      label: "收起与焦点",
      content: "按钮形态点外面或按 Escape 收起。标签形态的尾部操作收起时不可聚焦、对读屏隐藏，按下后默认收起并把焦点还给标签，可播报一句结果。",
    },
    {
      label: "减弱动效",
      content: "尺寸直接到位，伸出的内容只做淡入淡出，不做模糊和按下缩放。",
    },
  ],
};
