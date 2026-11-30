"use client";

import { SealBadge, type SealVariant } from "./component";

export function SealBadgeDemo({ variant = "bai", compact = false }: { variant?: SealVariant; compact?: boolean }) {
  const s = compact ? 0.8 : 1;
  const other: SealVariant = variant === "bai" ? "zhu" : "bai";
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <SealBadge text="雅集珍藏" variant={variant} size={60 * s} stampable />
      <SealBadge text="鉴赏" variant={other} size={60 * s} stampable />
      <SealBadge text="限" variant={variant} shape="round" size={48 * s} stampable />
      <SealBadge text="已鉴" variant={other} shape="round" size={56 * s} stampable />
      {!compact && <SealBadge text="¥1199" variant={variant} shape="rect" size={38} stampable />}
      {!compact && <SealBadge text="全量" variant={other} shape="rect" size={32} stampable />}
    </div>
  );
}
