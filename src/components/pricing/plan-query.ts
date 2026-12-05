import type {
  PricingAudience,
  PricingSelection,
  PricingSkuId,
} from "@/registry/blocks/pricing-matrix/component";

/** 能从地址栏预选的付费档；免费档不预选 */
const PAID_SKUS: readonly PricingSkuId[] = [
  "ui-yearly",
  "ui-lifetime",
  "blocks-yearly",
  "blocks-lifetime",
  "bundle",
  "oriental-kit",
  "ai-kit",
];

const TEAM_MIN_SEATS = 2;
const TEAM_MAX_SEATS = 50;

export interface PlanQuery {
  sku: PricingSkuId;
  audience: PricingAudience;
  seats: number;
}

/** 从别的页面跳到定价页并预选这一档 */
export function planQueryHref(sel: PricingSelection): string {
  const params = new URLSearchParams({ plan: sel.sku, audience: sel.audience, seats: String(sel.seats) });
  return `/pricing/?${params.toString()}#plans`;
}

/** 读地址栏参数；档位不认识时返回 null，其余乱写的值按默认处理 */
export function parsePlanQuery(search: string): PlanQuery | null {
  const params = new URLSearchParams(search);
  const sku = params.get("plan") as PricingSkuId | null;
  if (!sku || !PAID_SKUS.includes(sku)) return null;
  const audience: PricingAudience = params.get("audience") === "team" ? "team" : "individual";
  if (audience === "individual") return { sku, audience, seats: 1 };
  const raw = Math.trunc(Number(params.get("seats")));
  const seats = Number.isFinite(raw) && raw > 0 ? Math.min(TEAM_MAX_SEATS, Math.max(TEAM_MIN_SEATS, raw)) : TEAM_MIN_SEATS;
  return { sku, audience, seats };
}
