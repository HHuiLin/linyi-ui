"use client";

import * as React from "react";
import { CtaAmbientBanner, type CtaEffect, type CtaSurface } from "./component";

export interface CtaAmbientBannerDemoProps {
  surface?: CtaSurface;
  effect?: CtaEffect;
  compact?: boolean;
}

export function CtaAmbientBannerDemo({ surface = "paper", effect = "both", compact = false }: CtaAmbientBannerDemoProps) {
  const [notice, setNotice] = React.useState("");

  return (
    <div className="w-full bg-canvas">
      <CtaAmbientBanner
        surface={surface}
        effect={effect}
        eyebrow="团队版"
        title="把下一次发布交给整个团队一起看"
        description={compact ? undefined : "预览、评论与回滚放在同一个地方，成员按角色参与，发布记录全部可查。"}
        primaryAction={{ label: "试用 14 天", onClick: () => setNotice("已点击试用") }}
        secondaryAction={{ label: "预约演示", onClick: () => setNotice("已点击预约演示") }}
        note="试用期内不收费，到期前可随时取消"
      />
      <p role="status" aria-live="polite" className="sr-only">
        {notice}
      </p>
    </div>
  );
}
