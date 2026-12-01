"use client";

import { OrientalExhibitionHero } from "./component";

export function OrientalExhibitionHeroDemo({ compact = false }: { compact?: boolean }) {
  return (
    <OrientalExhibitionHero
      title="听雨器物"
      subtitle={compact ? undefined : "宋代青瓷与当代展陈"}
      headline="留白处，见器物"
      caption="云岚只作背景，器物名称和尺寸放在题跋里。"
      primaryAction={{ label: "看典藏", onClick: () => {} }}
      secondaryAction={{ label: "看工序", onClick: () => {} }}
      colophon={{
        title: "展签",
        body: "天青一色，口沿露褐。宜放低柜，让人平视釉面。",
        signature: "丙午冬月",
        seal: "雨",
      }}
    />
  );
}
