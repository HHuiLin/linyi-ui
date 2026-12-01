"use client";

import { CATALOG_ITEMS, getItemsBySection } from "@/data/catalog";
import { PAGES } from "@/data/pages";
import { TEMPLATES } from "@/data/templates";
import { PricingMatrix } from "./component";

export function PricingMatrixDemo({ compact = false }: { compact?: boolean }) {
  const freeComponents = CATALOG_ITEMS.filter((item) => item.tier === "free").length;
  const blocksProCount = getItemsBySection("blocks").filter((item) => item.tier === "pro").length;
  return (
    <PricingMatrix
      compact={compact}
      mode="three-tier"
      freeComponents={freeComponents}
      blocksProCount={blocksProCount}
      pagesCount={PAGES.length}
      templatesCount={TEMPLATES.length}
    />
  );
}
