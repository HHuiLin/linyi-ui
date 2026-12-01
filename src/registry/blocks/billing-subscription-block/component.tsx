"use client";

import * as React from "react";
import { CreditCard, Download, Loader2, Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  AlertDialog,
  alertDialogActionVariants,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/registry/ui/alert-dialog/component";

export type SubscriptionStatus = "active" | "trialing" | "past_due" | "canceled";
export type InvoiceStatus = "paid" | "open" | "void";

export interface BillingPlan {
  name: string;
  /** 已格式化的价格，如 “¥79” */
  price: string;
  period?: string;
  status: SubscriptionStatus;
  /** 续费、试用结束或停用日期的说明，如 “2027 年 1 月 1 日续费” */
  renewalNote?: string;
  /** 套餐附注，如席位数 */
  details?: string[];
}

export interface BillingQuota {
  id: string;
  label: string;
  used: number;
  limit: number;
  unit?: string;
  /** 数值格式化，默认千分位 */
  format?: (value: number) => string;
}

export interface PaymentMethod {
  id: string;
  /** 卡组织或支付渠道名称 */
  brand: string;
  /** 只传末四位，组件不接收完整卡号 */
  last4: string;
  /** 到期时间，如 “08/28” */
  expires?: string;
  isDefault?: boolean;
}

export interface BillingInvoice {
  id: string;
  number: string;
  /** 已格式化的日期 */
  date: string;
  /** 已格式化的金额 */
  amount: string;
  status: InvoiceStatus;
}

export interface BillingSubscriptionBlockProps extends React.ComponentPropsWithRef<"section"> {
  plan: BillingPlan;
  quotas?: BillingQuota[];
  paymentMethods?: PaymentMethod[];
  invoices?: BillingInvoice[];
  onChangePlan?: () => void;
  /** 确认取消订阅；返回 Promise 时对话框显示处理中 */
  onCancelSubscription?: () => void | Promise<void>;
  /** 取消确认说明，由业务方写清停用后的变化 */
  cancelDescription?: React.ReactNode;
  onAddPaymentMethod?: () => void;
  onSetDefaultPaymentMethod?: (id: string) => void;
  onRemovePaymentMethod?: (id: string) => void;
  /** 下载账单；返回 Promise 时该行显示下载中 */
  onDownloadInvoice?: (invoice: BillingInvoice) => void | Promise<void>;
  /** 用量达到该比例显示警示色，默认 0.8 */
  warnAt?: number;
  headingLevel?: 2 | 3;
}

const STATUS_TEXT: Record<SubscriptionStatus, { label: string; tone: string }> = {
  active: { label: "生效中", tone: "bg-success-soft text-success" },
  trialing: { label: "试用中", tone: "bg-info-soft text-info" },
  past_due: { label: "待付款", tone: "bg-warning-soft text-warning" },
  canceled: { label: "已取消", tone: "bg-well text-fg-muted" },
};

const INVOICE_TEXT: Record<InvoiceStatus, { label: string; tone: string }> = {
  paid: { label: "已支付", tone: "text-success" },
  open: { label: "待支付", tone: "text-warning" },
  void: { label: "已作废", tone: "text-fg-muted" },
};

const fmt = (n: number) => n.toLocaleString("zh-CN");

function QuotaBar({ quota, warnAt }: { quota: BillingQuota; warnAt: number }) {
  const ratio = quota.limit > 0 ? Math.min(1, quota.used / quota.limit) : 0;
  const tone = ratio >= 1 ? "bg-danger" : ratio >= warnAt ? "bg-warning" : "bg-accent";
  const f = quota.format ?? fmt;
  const valueText = `${f(quota.used)} / ${f(quota.limit)}${quota.unit ? ` ${quota.unit}` : ""}`;
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-3 text-xs">
        <span id={`quota-${quota.id}`} className="text-fg-secondary">
          {quota.label}
        </span>
        <span className={cn("font-mono-num", ratio >= 1 ? "text-danger" : "text-fg")}>{valueText}</span>
      </div>
      <div
        role="meter"
        aria-labelledby={`quota-${quota.id}`}
        aria-valuemin={0}
        aria-valuemax={quota.limit}
        aria-valuenow={Math.min(quota.used, quota.limit)}
        aria-valuetext={`${valueText}，已用 ${Math.round(ratio * 100)}%`}
        className="h-1.5 overflow-hidden rounded-pill bg-well"
      >
        {/* 只改 scaleX，宽度不参与布局重排 */}
        <div
          className={cn(
            "h-full w-full origin-left rounded-pill transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
            tone
          )}
          style={{ transform: `scaleX(${ratio})` }}
        />
      </div>
    </div>
  );
}

/**
 * 账单与订阅管理：当前套餐状态卡、资源配额进度条、支付方式管理与历史账单下载表。
 * 全部数据由外部传入，操作通过回调交给业务层；取消订阅走确认对话框。
 */
export function BillingSubscriptionBlock({
  plan,
  quotas = [],
  paymentMethods = [],
  invoices = [],
  onChangePlan,
  onCancelSubscription,
  cancelDescription = "确认后，当前计费周期结束前仍可继续使用。",
  onAddPaymentMethod,
  onSetDefaultPaymentMethod,
  onRemovePaymentMethod,
  onDownloadInvoice,
  warnAt = 0.8,
  headingLevel = 2,
  className,
  ...props
}: BillingSubscriptionBlockProps) {
  const H = `h${headingLevel}` as "h2" | "h3";
  const status = STATUS_TEXT[plan.status];
  const [cancelOpen, setCancelOpen] = React.useState(false);
  const [canceling, setCanceling] = React.useState(false);
  const [downloading, setDownloading] = React.useState<string | null>(null);

  const confirmCancel = async () => {
    if (!onCancelSubscription) return;
    const result = onCancelSubscription();
    if (result && typeof (result as Promise<void>).then === "function") {
      setCanceling(true);
      try {
        await result;
        setCancelOpen(false);
      } catch {
        // 失败时保持对话框打开，错误提示由业务层负责
      } finally {
        setCanceling(false);
      }
    } else {
      setCancelOpen(false);
    }
  };

  const download = async (invoice: BillingInvoice) => {
    const result = onDownloadInvoice?.(invoice);
    if (result && typeof (result as Promise<void>).then === "function") {
      setDownloading(invoice.id);
      try {
        await result;
      } catch {
        // 下载失败的提示由业务层负责
      } finally {
        setDownloading(null);
      }
    }
  };

  const card = "rounded-panel border border-line bg-surface p-5";

  return (
    <section className={cn("@container w-full", className)} {...props}>
      <div className="mx-auto grid min-w-0 max-w-5xl gap-4 px-4 py-6 @3xl:grid-cols-5 @3xl:py-8">
        {/* 套餐状态 */}
        <div className={cn(card, "flex flex-col gap-4 @3xl:col-span-3")}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs text-fg-muted">当前套餐</p>
              <H className="mt-1 flex items-center gap-2 text-lg font-semibold tracking-tight text-fg">
                {plan.name}
                <span className={cn("rounded-badge px-1.5 py-0.5 text-[11px] font-medium", status.tone)}>{status.label}</span>
              </H>
            </div>
            <p className="font-mono-num text-2xl font-semibold text-fg">
              {plan.price}
              {plan.period && <span className="ml-1 text-xs font-normal text-fg-muted">{plan.period}</span>}
            </p>
          </div>
          {(plan.renewalNote || plan.details?.length) && (
            <ul className="space-y-1 text-xs text-fg-secondary">
              {plan.renewalNote && <li>{plan.renewalNote}</li>}
              {plan.details?.map((d) => <li key={d}>{d}</li>)}
            </ul>
          )}
          <div className="mt-auto flex flex-wrap gap-2">
            {onChangePlan && (
              <button type="button" onClick={onChangePlan} className="ui-btn ui-btn-solid h-9 rounded-[8px] px-3.5 text-xs">
                调整套餐
              </button>
            )}
            {onCancelSubscription && plan.status !== "canceled" && (
              <AlertDialog open={cancelOpen} onOpenChange={(open) => !canceling && setCancelOpen(open)}>
                <button type="button" onClick={() => setCancelOpen(true)} className="ui-btn ui-btn-default h-9 rounded-[8px] px-3.5 text-xs">
                  取消订阅
                </button>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>取消 {plan.name} 订阅？</AlertDialogTitle>
                    <AlertDialogDescription>{cancelDescription}</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel disabled={canceling}>保留订阅</AlertDialogCancel>
                    {/* 普通按钮：等回调完成后再关闭，处理中保持对话框打开 */}
                    <button
                      type="button"
                      onClick={confirmCancel}
                      disabled={canceling}
                      aria-busy={canceling || undefined}
                      className={cn(alertDialogActionVariants({ intent: "danger" }), "gap-1.5")}
                    >
                      {canceling && <Loader2 aria-hidden="true" className="size-3.5 animate-spin motion-reduce:animate-none" />}
                      {canceling ? "处理中" : "确认取消"}
                    </button>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </div>

        {/* 资源配额 */}
        {quotas.length > 0 && (
          <div className={cn(card, "space-y-4 @3xl:col-span-2")}>
            <H className="text-sm font-semibold text-fg">本周期用量</H>
            {quotas.map((q) => (
              <QuotaBar key={q.id} quota={q} warnAt={warnAt} />
            ))}
          </div>
        )}

        {/* 支付方式 */}
        <div className={cn(card, "space-y-3 @3xl:col-span-5")}>
          <div className="flex items-center justify-between gap-3">
            <H className="text-sm font-semibold text-fg">支付方式</H>
            {onAddPaymentMethod && (
              <button type="button" onClick={onAddPaymentMethod} className="ui-btn ui-btn-default h-8 gap-1 rounded-[8px] px-2.5 text-xs">
                <Plus aria-hidden="true" className="size-3.5" />
                添加
              </button>
            )}
          </div>
          {paymentMethods.length === 0 ? (
            <p className="rounded-well border border-dashed border-line-strong p-4 text-center text-xs text-fg-muted">还没有支付方式</p>
          ) : (
            <ul className="grid gap-2 @2xl:grid-cols-2">
              {paymentMethods.map((m) => (
                <li
                  key={m.id}
                  className={cn(
                    "flex flex-wrap items-center gap-3 rounded-well border p-3",
                    m.isDefault ? "border-accent-border bg-accent-soft/40" : "border-line"
                  )}
                >
                  <span aria-hidden="true" className="inline-flex size-9 shrink-0 items-center justify-center rounded-[8px] bg-well text-fg-secondary">
                    <CreditCard className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 text-xs font-medium text-fg">
                      {m.brand}
                      <span className="font-mono-num">•••• {m.last4}</span>
                      {m.isDefault && <span className="rounded-badge bg-accent-soft px-1.5 py-px text-[10px] text-accent">默认</span>}
                    </span>
                    {m.expires && <span className="mt-0.5 block font-mono-num text-[11px] text-fg-muted">到期 {m.expires}</span>}
                  </span>
                  <span className="flex shrink-0 gap-1">
                    {!m.isDefault && onSetDefaultPaymentMethod && (
                      <button
                        type="button"
                        onClick={() => onSetDefaultPaymentMethod(m.id)}
                        aria-label={`将 ${m.brand} 末四位 ${m.last4} 设为默认`}
                        className="h-8 cursor-pointer rounded-[8px] px-2 text-xs text-fg-secondary outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent [@media(hover:hover)_and_(pointer:fine)]:hover:bg-well [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg"
                      >
                        设为默认
                      </button>
                    )}
                    {!m.isDefault && onRemovePaymentMethod && (
                      <button
                        type="button"
                        onClick={() => onRemovePaymentMethod(m.id)}
                        aria-label={`移除 ${m.brand} 末四位 ${m.last4}`}
                        className="h-8 cursor-pointer rounded-[8px] px-2 text-xs text-danger outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent [@media(hover:hover)_and_(pointer:fine)]:hover:bg-danger-soft"
                      >
                        移除
                      </button>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 历史账单 */}
        <div className={cn(card, "min-w-0 space-y-3 p-0 @3xl:col-span-5")}>
          <H className="px-5 pt-5 text-sm font-semibold text-fg">历史账单</H>
          {invoices.length === 0 ? (
            <p className="px-5 pb-5 text-xs text-fg-muted">还没有账单</p>
          ) : (
            <div
              role="region"
              aria-label="历史账单，可横向滚动"
              tabIndex={0}
              className="w-full min-w-0 overflow-x-auto overscroll-x-contain pb-2 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
            >
              <table className="w-full min-w-[520px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-y border-line bg-surface-2/40 text-fg-muted">
                    <th scope="col" className="px-5 py-2 font-medium">账单号</th>
                    <th scope="col" className="px-3 py-2 font-medium">日期</th>
                    <th scope="col" className="px-3 py-2 text-right font-medium">金额</th>
                    <th scope="col" className="px-3 py-2 font-medium">状态</th>
                    <th scope="col" className="px-5 py-2 text-right font-medium">
                      <span className="sr-only">操作</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((inv) => {
                    const s = INVOICE_TEXT[inv.status];
                    const busy = downloading === inv.id;
                    return (
                      <tr key={inv.id} className="border-b border-line last:border-b-0">
                        <td className="px-5 py-2.5 font-mono-num text-fg">{inv.number}</td>
                        <td className="px-3 py-2.5 font-mono-num text-fg-secondary">{inv.date}</td>
                        <td className="px-3 py-2.5 text-right font-mono-num text-fg">{inv.amount}</td>
                        <td className={cn("px-3 py-2.5", s.tone)}>{s.label}</td>
                        <td className="px-5 py-1.5 text-right">
                          {onDownloadInvoice && inv.status !== "void" && (
                            <button
                              type="button"
                              onClick={() => download(inv)}
                              disabled={busy}
                              aria-label={`下载账单 ${inv.number}`}
                              aria-busy={busy || undefined}
                              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[8px] px-2 text-fg-secondary outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-default disabled:opacity-60 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-well [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg"
                            >
                              {busy ? (
                                <Loader2 aria-hidden="true" className="size-3.5 animate-spin motion-reduce:animate-none" />
                              ) : (
                                <Download aria-hidden="true" className="size-3.5" />
                              )}
                              PDF
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
