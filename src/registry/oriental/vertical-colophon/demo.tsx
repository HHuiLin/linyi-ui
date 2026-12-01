"use client";

import { VerticalColophon, type ColophonDirection } from "./component";

export interface VerticalColophonDemoProps {
  direction?: ColophonDirection;
  compact?: boolean;
}

function Seal() {
  return (
    <span
      aria-label="印章：听雨"
      role="img"
      className="inline-grid size-7 grid-cols-1 place-items-center rounded-[3px] font-kai text-[10px] leading-none"
      style={{ background: "var(--oriental-cinnabar, #C23B26)", color: "var(--oriental-seal-yin-fg, #FBF8F1)" }}
    >
      <span>听</span>
      <span>雨</span>
    </span>
  );
}

export function VerticalColophonDemo({ direction = "auto", compact = false }: VerticalColophonDemoProps) {
  return (
    <VerticalColophon
      key={direction}
      className="max-w-[460px]"
      defaultDirection={direction}
      title="题汝窑洗"
      signature="丙午冬月 书于听雨轩"
      seal={<Seal />}
      height={compact ? "13rem" : "17rem"}
    >
      <p>雨过天青云破处，</p>
      <p>者般颜色作将来。</p>
      {!compact && (
        <>
          <p>釉含玛瑙光微敛，</p>
          <p>开片如冰映雪开。</p>
        </>
      )}
    </VerticalColophon>
  );
}
