"use client";

import { ArtifactCollectionWall, type ArtifactItem } from "./component";

const ITEMS: ArtifactItem[] = [
  {
    id: "wash",
    name: "汝窑天青釉洗",
    dynasty: "宋",
    material: "porcelain",
    materialLabel: "瓷器",
    tone: "celadon",
    span: "tall",
    summary: "釉面匀净，口沿露褐",
    specs: [
      { label: "口径", value: "14.2 cm" },
      { label: "高", value: "4.6 cm" },
    ],
    note: "支钉痕细而疏，宜近看釉面，不宜从上方打强光。",
  },
  {
    id: "box",
    name: "剔红花卉盒",
    dynasty: "明",
    material: "lacquer",
    materialLabel: "漆器",
    tone: "lacquer",
    span: "wide",
    summary: "盖面锦地，边墙刻回纹",
    specs: [
      { label: "径", value: "12.8 cm" },
      { label: "高", value: "6.1 cm" },
    ],
    note: "漆层较厚，避免长时间日光直射。",
  },
  {
    id: "cicada",
    name: "青玉蝉",
    dynasty: "汉",
    material: "jade",
    materialLabel: "玉器",
    tone: "jade",
    summary: "八刀法，双翼外张",
    specs: [{ label: "长", value: "5.4 cm" }],
    note: "玉色偏青白，展柜内保持干燥。",
  },
  {
    id: "pot",
    name: "紫砂掇球壶",
    dynasty: "清",
    material: "zisha",
    materialLabel: "紫砂",
    tone: "zisha",
    summary: "壶身近球，盖钮为的子",
    specs: [{ label: "容量", value: "180 ml" }],
    note: "泥色深栗，把手内侧有指纹状修痕。",
  },
  {
    id: "jue",
    name: "青铜爵",
    dynasty: "商",
    material: "bronze",
    materialLabel: "青铜",
    tone: "bronze",
    summary: "深腹，三足外撇",
    specs: [{ label: "高", value: "18.6 cm" }],
    note: "腹内有铸痕，展陈时不要擦拭高光。",
  },
  {
    id: "silk",
    name: "缂丝山水",
    dynasty: "宋",
    material: "textile",
    materialLabel: "织物",
    tone: "silk",
    span: "wide",
    summary: "通经断纬，远山只用两色",
    specs: [{ label: "幅", value: "28 × 46 cm" }],
    note: "织物怕折，展出时保持平铺。",
  },
];

export function ArtifactCollectionWallDemo({ compact = false }: { compact?: boolean }) {
  return <ArtifactCollectionWall items={compact ? ITEMS.slice(0, 4) : ITEMS} />;
}
