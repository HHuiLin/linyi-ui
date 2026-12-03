import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "cinnabar-seal",
  section: "oriental",
  code: "E.04",
  name: "宣纸朱砂印鉴",
  summary: "具矿物朱砂颗粒肌理与纸面按压微渗手感的东方篆印组件，支持朱文、白文与闲章三态落印。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion"],
  params: [
    {
      key: "carving",
      label: "篆刻阴阳性",
      type: "select",
      options: [
        { value: "yang", label: "朱文（阳刻）" },
        { value: "yin", label: "白文（阴刻）" },
        { value: "leisure", label: "引首闲章" },
      ],
      defaultValue: "yin",
    },
    {
      key: "pigment",
      label: "印泥色料",
      type: "select",
      options: [
        { value: "cinnabar", label: "西泠朱砂" },
        { value: "pine", label: "徽州松烟" },
        { value: "jade", label: "石绿松石" },
      ],
      defaultValue: "cinnabar",
    },
  ],
  specs: [
    { label: "印泥质感", content: "通过矿物噪点滤镜模拟朱砂油脂颗粒与纸面轻微浸润，而非纯色扁平方块。" },
    { label: "落印微动效", content: "按压触发下沉阻尼、2° 手工落印偏角与极淡印泥渗墨波纹，并记录落印时间。" },
    { label: "应用场景", content: "文档定稿签章、作品署名落款、高仪式感确认操作与典藏徽标。" },
  ],
};
