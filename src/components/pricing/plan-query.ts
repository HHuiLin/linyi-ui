import type {
  PricingAudience,
  PricingSelection,
  PricingSkuId,
} from "@/registry/blocks/pricing-matrix/component";

/** 能从地址栏预选的档：只限三档定价矩阵上卖的付费档，免费档不预选 */
const PAID_SKUS: readonly PricingSkuId[] = ["blocks-yearly", "blocks-lifetime", "bundle"];

const TEAM_MIN_SEATS = 2;
const TEAM_MAX_SEATS = 50;

export interface PlanQuery {
  sku: PricingSkuId;
  audience: PricingAudience;
  seats: number;
}

type PaidSku = Exclude<PricingSkuId, "free">;

/** 档位名，不带周期；周期写在价格后面，免得提示里出现两次 */
export const PLAN_NAMES: Record<PaidSku, string> = {
  "ui-yearly": "Pro 区块与整页",
  "ui-lifetime": "Pro 区块与整页",
  "blocks-yearly": "Pro 区块与整页",
  "blocks-lifetime": "Pro 区块与整页",
  "oriental-kit": "东方雅集套件",
  bundle: "Pro 全量含模板",
  "ai-kit": "AI 代理套件",
};

/** 在定价矩阵里点了付费档后，授权区那行提示 */
export function selectionNote(sel: PricingSelection & { sku: PaidSku }): string {
  const seatText = sel.audience === "team" ? `${sel.seats} 席位 · ` : "";
  const cycleText = sel.sku === "blocks-yearly" || sel.sku === "ui-yearly" ? "/年" : " 买断";
  return `已选择 ${PLAN_NAMES[sel.sku]}（${seatText}¥${sel.totalPrice.toLocaleString("zh-CN")}${cycleText}）`;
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
