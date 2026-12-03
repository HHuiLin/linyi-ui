import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "action-swap",
  section: "motion",
  code: "M.63",
  name: "换态按钮",
  summary: "一个按钮位里换几种状态，宽度跟着文字平滑变化，文字和图标虚化、上卷或逐字换上。",
  tier: "free",
  since: "2026-12-03",
  stageWidth: "card",
  dependencies: ["class-variance-authority", "motion"],
  registryDependencies: ["cn", "motion", "linyi-theme"],
  params: [
    {
      key: "animation",
      label: "换法",
      type: "select",
      options: [
        { value: "blur", label: "虚化" },
        { value: "roll", label: "上卷" },
        { value: "cascade", label: "逐字" },
      ],
      defaultValue: "blur",
    },
  ],
  specs: [
    {
      label: "外形连续",
      content: "按钮不重挂，只在状态变化时让宽度跟着弹簧走；图标和文字只跟位置，不随宽度拉伸。中途连按会弯向新目标，不从头播。",
    },
    {
      label: "三种换法",
      content: "虚化是缩放加轻度模糊，上卷是新内容从下方滚上来，逐字按用户看到的字逐个落定，表情不会被拆开。文字和图标也能单独拿出来用。",
    },
    {
      label: "播报与复位",
      content: "按下换态后礼貌播报新状态，自动复位不念。resetAfter 让复制、保存这类按钮停一会儿自己回到第一项。减弱动效时原地切换。",
    },
  ],
};
