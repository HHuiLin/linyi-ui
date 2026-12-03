import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "duobaoge-bento",
  section: "oriental",
  code: "E.15",
  name: "多宝格错落展柜",
  summary: "源自清宫博古架的东方原生非对称 Bento 展陈区块，含月格、错格与可滑出暗格抽屉。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["motion"],
  registryDependencies: ["cn", "motion"],
  params: [
    {
      key: "cabinetTone",
      label: "格架木韵",
      type: "select",
      options: [
        { value: "xuan", label: "素宣浅格" },
        { value: "rosewood", label: "紫檀深格" },
      ],
      defaultValue: "xuan",
    },
  ],
  specs: [
    { label: "错落空间", content: "打破均等方块网格，以月洞圆格、长短错层格与竖立托格构成东方博古空间秩序。" },
    { label: "暗格交互", content: "点击任意格位即平滑滑出隐藏「暗格」释文槽，展示该藏品或产品特性的材质与参数。" },
    { label: "应用场景", content: "品牌核心资产矩阵、高定产品特性展陈、文化藏品橱窗与专题导航页。" },
  ],
};
