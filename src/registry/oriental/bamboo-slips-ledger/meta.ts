import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "bamboo-slips-ledger",
  section: "oriental",
  code: "E.06",
  name: "汉简编联简册",
  summary: "仿居延汉简韦编连简结构，立式竹简带木理包浆质感，点击抽简上浮并平滑展开考据释文。",
  tier: "free",
  since: "2026-11-27",
  featuredHome: true,
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion", "touch"],
  params: [
    {
      key: "woodTone",
      label: "简牍木色",
      type: "select",
      options: [
        { value: "bamboo", label: "熟竹青黄" },
        { value: "pine", label: "居延松木" },
        { value: "charred", label: "古漆乌简" },
      ],
      defaultValue: "bamboo",
    },
  ],
  specs: [
    { label: "器物肌理", content: "纵纹竹木纹理配双道丝绳编联阴影，选中竹简向前抽升并浮现温润顶光。" },
    { label: "微交互动效", content: "采用弹簧抽离位移与右侧释文平滑淡入，支持键盘左右方向键翻简。" },
    { label: "应用场景", content: "品牌大事记、文化考据档案、版本纪年史与策展导览目录。" },
  ],
};
