"use client";

import { AtelierEditorialSplit, type MineralSwatch } from "./component";

const SWATCHES: MineralSwatch[] = [
  { id: "azurite", name: "石青", code: "三青", color: "var(--oriental-atelier-azurite, #3E6B66)" },
  { id: "malachite", name: "石绿", code: "二绿", color: "var(--oriental-atelier-malachite, #6E8F62)" },
  { id: "ochre", name: "赭石", code: "浅赭", color: "var(--oriental-atelier-ochre, #A56A45)" },
];

export function AtelierEditorialSplitDemo({ compact = false }: { compact?: boolean }) {
  return (
    <AtelierEditorialSplit
      title="听雨轩"
      format={compact ? "album" : "album"}
      frameTitle="青瓷"
      paragraphs={
        compact
          ? ["只做小件，釉色跟天气走。"]
          : ["听雨轩做小件青瓷，釉色跟当天的天光走。", "展柜不打顶光，让人平视口沿那一圈露胎。"]
      }
      swatches={SWATCHES}
      specs={[
        { label: "窑口", value: "自建梭式窑" },
        { label: "单窑", value: "24 件" },
        { label: "周期", value: "18 天" },
        { label: "主釉", value: "天青" },
      ]}
    />
  );
}
