"use client";

import * as React from "react";
import { BillingSubscriptionBlock, type BillingPlan, type PaymentMethod } from "./component";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const INVOICES = [
  { id: "inv-6", number: "LY-2026-11", date: "2026-11-01", amount: "¥948.00", status: "paid" as const },
  { id: "inv-5", number: "LY-2026-10", date: "2026-10-01", amount: "¥948.00", status: "paid" as const },
  { id: "inv-4", number: "LY-2026-09", date: "2026-09-01", amount: "¥869.00", status: "paid" as const },
  { id: "inv-3", number: "LY-2026-08", date: "2026-08-01", amount: "¥869.00", status: "void" as const },
];

export function BillingSubscriptionBlockDemo({ compact = false }: { compact?: boolean }) {
  const [plan, setPlan] = React.useState<BillingPlan>({
    name: "团队版",
    price: "¥79",
    period: "/ 人·月",
    status: "active",
    renewalNote: "2027 年 1 月 1 日按 12 个席位续费",
    details: ["已用 12 / 15 个席位", "按月付费，可随时调整"],
  });
  const [methods, setMethods] = React.useState<PaymentMethod[]>([
    { id: "pm-1", brand: "招商银行信用卡", last4: "4242", expires: "08/28", isDefault: true },
    { id: "pm-2", brand: "企业对公账户", last4: "0019" },
  ]);
  const [note, setNote] = React.useState("");

  return (
    <div className={compact ? "h-[420px] w-full overflow-y-auto bg-canvas" : "w-full bg-canvas"}>
      <BillingSubscriptionBlock
        plan={plan}
        quotas={[
          { id: "builds", label: "构建分钟数", used: 1840, limit: 3000, unit: "分钟" },
          { id: "storage", label: "存储空间", used: 86, limit: 100, unit: "GB" },
          { id: "seats", label: "成员席位", used: 12, limit: 15, unit: "个" },
        ]}
        paymentMethods={methods}
        invoices={INVOICES}
        onChangePlan={() => setNote("已打开套餐选择")}
        cancelDescription="当前周期结束前仍可使用。之后工作区会降为免费版，超出免费额度的项目改为只读。"
        onCancelSubscription={async () => {
          await wait(900);
          setPlan((p) => ({ ...p, status: "canceled", renewalNote: "2027 年 1 月 1 日后降为免费版" }));
          setNote("订阅已取消，当前周期结束前仍可使用");
        }}
        onAddPaymentMethod={() => setNote("已打开添加支付方式")}
        onSetDefaultPaymentMethod={(id) => setMethods((list) => list.map((m) => ({ ...m, isDefault: m.id === id })))}
        onRemovePaymentMethod={(id) => setMethods((list) => list.filter((m) => m.id !== id))}
        onDownloadInvoice={async (inv) => {
          await wait(700);
          setNote(`账单 ${inv.number} 已生成`);
        }}
      />
      <p role="status" className="mx-auto max-w-5xl px-4 pb-6 text-xs text-fg-muted">
        {note}
      </p>
    </div>
  );
}
