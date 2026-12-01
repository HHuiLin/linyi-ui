"use client";

import * as React from "react";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/cn";

/** true 为包含，false 或 null 为不包含，字符串与数字按原样显示 */
export type ComparisonValue = boolean | string | number | null;

export interface ComparisonPlan {
  id: string;
  name: string;
  /** 已格式化的价格，如 “¥79” */
  price?: string;
  /** 价格后的周期，如 “/ 月” */
  period?: string;
  /** 推荐方案，整列加底色 */
  highlight?: boolean;
  /** 方案名旁的标记，如 “推荐” */
  badge?: string;
  action?: { label: string; href?: string; onClick?: () => void };
}

export interface ComparisonRow {
  id: string;
  label: string;
  /** 行标题下方的说明 */
  hint?: string;
  /** 以方案 id 为键的取值 */
  values: Record<string, ComparisonValue>;
}

export interface ComparisonGroup {
  id: string;
  label: string;
  rows: ComparisonRow[];
}

export interface ComparisonTableBlockProps extends Omit<React.ComponentPropsWithRef<"section">, "title"> {
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** 标题标签层级，默认 h2 */
  headingAs?: "h2" | "h3";
  plans: ComparisonPlan[];
  groups: ComparisonGroup[];
  /** 受控：窄屏下聚焦的方案 */
  focusPlan?: string;
  /** 窄屏默认聚焦的方案，默认取推荐方案 */
  defaultFocusPlan?: string;
  onFocusPlanChange?: (planId: string) => void;
  /** 受控：只显示各方案取值不同的行 */
  diffOnly?: boolean;
  defaultDiffOnly?: boolean;
  onDiffOnlyChange?: (diffOnly: boolean) => void;
  /** 与左侧相邻方案取值不同的格子加底色，默认开启 */
  highlightDiff?: boolean;
  /** 表头吸顶距离，默认 0px，页面有固定顶栏时传入顶栏高度 */
  stickyTop?: string;
  /** 界面文字 */
  labels?: {
    included?: string;
    excluded?: string;
    diffOnly?: string;
    changed?: (previousPlan: string) => string;
    feature?: string;
    choosePlan?: string;
  };
}

const DEFAULT_LABELS = {
  included: "包含",
  excluded: "不包含",
  diffOnly: "只看差异",
  changed: (prev: string) => `较${prev}有变化`,
  feature: "能力",
  choosePlan: "选择方案",
};

function same(a: ComparisonValue | undefined, b: ComparisonValue | undefined) {
  const na = a === null || a === undefined ? false : a;
  const nb = b === null || b === undefined ? false : b;
  return na === nb;
}

function ValueCell({ value, labels }: { value: ComparisonValue | undefined; labels: typeof DEFAULT_LABELS }) {
  if (value === true) {
    return (
      <>
        <Check className="size-4 text-accent" aria-hidden="true" />
        <span className="sr-only">{labels.included}</span>
      </>
    );
  }
  if (value === false || value === null || value === undefined) {
    return (
      <>
        <Minus className="size-4 text-fg-muted opacity-60" aria-hidden="true" />
        <span className="sr-only">{labels.excluded}</span>
      </>
    );
  }
  return <span className="font-mono-num text-[13px] text-fg">{value}</span>;
}

function PlanAction({ plan, className }: { plan: ComparisonPlan; className?: string }) {
  if (!plan.action) return null;
  const cls = cn(
    "h-control-sm px-3.5 text-xs",
    plan.highlight ? "lg-btn lg-accent" : "ui-btn ui-btn-default",
    className
  );
  return plan.action.href ? (
    <a href={plan.action.href} onClick={plan.action.onClick} className={cls}>
      {plan.action.label}
    </a>
  ) : (
    <button type="button" onClick={plan.action.onClick} className={cls}>
      {plan.action.label}
    </button>
  );
}

/**
 * 方案能力对比区块：宽屏为吸顶表头的分组对比表，与左侧方案取值不同的格子加底色；
 * 按自身宽度在窄屏切换为单方案聚焦视图，逐行标出相对上一档的变化。
 */
export function ComparisonTableBlock({
  eyebrow,
  title,
  description,
  headingAs: Heading = "h2",
  plans,
  groups,
  focusPlan,
  defaultFocusPlan,
  onFocusPlanChange,
  diffOnly,
  defaultDiffOnly = false,
  onDiffOnlyChange,
  highlightDiff = true,
  stickyTop = "0px",
  labels: labelsProp,
  className,
  ...props
}: ComparisonTableBlockProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const [innerFocus, setInnerFocus] = React.useState(
    defaultFocusPlan ?? plans.find((p) => p.highlight)?.id ?? plans[0]?.id ?? ""
  );
  const focusId = focusPlan ?? innerFocus;
  const focusIndex = Math.max(0, plans.findIndex((p) => p.id === focusId));
  const focused = plans[focusIndex];
  const previous = focusIndex > 0 ? plans[focusIndex - 1] : undefined;

  const [innerDiff, setInnerDiff] = React.useState(defaultDiffOnly);
  const onlyDiff = diffOnly ?? innerDiff;

  const visibleGroups = React.useMemo(() => {
    if (!onlyDiff) return groups;
    return groups
      .map((g) => ({
        ...g,
        rows: g.rows.filter((r) => plans.some((p, i) => i > 0 && !same(r.values[p.id], r.values[plans[i - 1].id]))),
      }))
      .filter((g) => g.rows.length > 0);
  }, [groups, plans, onlyDiff]);

  const toggleDiff = () => {
    const next = !onlyDiff;
    if (diffOnly === undefined) setInnerDiff(next);
    onDiffOnlyChange?.(next);
  };

  const chooseFocus = (id: string) => {
    if (focusPlan === undefined) setInnerFocus(id);
    onFocusPlanChange?.(id);
  };

  const diffSwitch = (
    <button
      type="button"
      role="switch"
      aria-checked={onlyDiff}
      onClick={toggleDiff}
      className="group inline-flex h-8 cursor-pointer items-center gap-2 rounded-pill px-1 text-xs text-fg-secondary outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <span
        aria-hidden="true"
        className={cn(
          "relative inline-flex h-[18px] w-8 items-center rounded-pill border transition-colors duration-300",
          onlyDiff ? "border-accent bg-accent" : "border-line-strong bg-well"
        )}
      >
        <span
          className={cn(
            "absolute left-0.5 size-3 origin-center rounded-pill bg-surface shadow-panel transition-[transform,translate,scale] duration-500 ease-[cubic-bezier(0.34,1.28,0.42,1)] motion-reduce:transition-none group-active:scale-x-[1.14]",
            onlyDiff && "translate-x-[14px]"
          )}
        />
      </span>
      {labels.diffOnly}
    </button>
  );

  return (
    <section className={cn("@container w-full", className)} {...props}>
      <div className="mx-auto max-w-6xl px-4 py-14 @3xl:py-20">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            {eyebrow && <p className="mb-3 font-mono-num text-[11px] text-fg-muted">{eyebrow}</p>}
            {title && (
              <Heading className="text-balance text-2xl font-semibold tracking-tight text-fg @2xl:text-3xl">{title}</Heading>
            )}
            {description && <p className="mt-3 text-pretty text-sm leading-relaxed text-fg-secondary">{description}</p>}
          </div>
          {diffSwitch}
        </header>

        {/* 宽屏：分组对比表 */}
        <div className="hidden overflow-clip rounded-panel border border-line bg-surface @3xl:block">
          <table className="w-full table-fixed border-collapse text-left">
            <colgroup>
              <col className="w-[28%]" />
              {plans.map((p) => (
                <col key={p.id} />
              ))}
            </colgroup>
            <thead>
              <tr>
                <th
                  scope="col"
                  className="sticky z-[1] border-b border-line bg-surface px-5 py-4 align-bottom text-xs font-medium text-fg-muted"
                  style={{ top: stickyTop }}
                >
                  {labels.feature}
                </th>
                {plans.map((p) => (
                  <th
                    key={p.id}
                    scope="col"
                    className={cn(
                      "sticky z-[1] border-b border-line px-4 py-4 align-bottom",
                      p.highlight ? "bg-[color-mix(in_oklab,var(--accent)_6%,var(--bg-surface))]" : "bg-surface"
                    )}
                    style={{ top: stickyTop }}
                  >
                    <div className="flex flex-col items-start gap-1.5">
                      <span className="flex items-center gap-2 text-sm font-semibold text-fg">
                        {p.name}
                        {p.badge && (
                          <span className="rounded-badge bg-accent-soft px-1.5 py-0.5 text-[10px] font-medium text-accent">
                            {p.badge}
                          </span>
                        )}
                      </span>
                      {p.price && (
                        <span className="font-mono-num text-lg font-semibold text-fg">
                          {p.price}
                          {p.period && <span className="ml-1 text-xs font-normal text-fg-muted">{p.period}</span>}
                        </span>
                      )}
                      <PlanAction plan={p} className="mt-1" />
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            {visibleGroups.map((g) => (
              <tbody key={g.id}>
                <tr>
                  <th
                    scope="colgroup"
                    colSpan={plans.length + 1}
                    className="border-b border-line bg-well px-5 py-2 text-left text-[11px] font-medium text-fg-secondary"
                  >
                    {g.label}
                  </th>
                </tr>
                {g.rows.map((r) => (
                  <tr key={r.id} className="border-b border-line last:border-b-0">
                    <th scope="row" className="px-5 py-3 text-left align-middle font-normal">
                      <span className="block text-[13px] text-fg">{r.label}</span>
                      {r.hint && <span className="mt-0.5 block text-[11px] text-fg-muted">{r.hint}</span>}
                    </th>
                    {plans.map((p, i) => {
                      const changed = highlightDiff && i > 0 && !same(r.values[p.id], r.values[plans[i - 1].id]);
                      return (
                        <td
                          key={p.id}
                          data-changed={changed || undefined}
                          className={cn(
                            "px-4 py-3 align-middle",
                            p.highlight && "bg-[color-mix(in_oklab,var(--accent)_4%,transparent)]",
                            changed && "bg-[color-mix(in_oklab,var(--accent)_10%,transparent)]"
                          )}
                        >
                          <span className="inline-flex items-center">
                            <ValueCell value={r.values[p.id]} labels={labels} />
                          </span>
                          {changed && <span className="sr-only">（{labels.changed(plans[i - 1].name)}）</span>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>

        {/* 窄屏：单方案聚焦 */}
        <div className="@3xl:hidden">
          <div
            role="group"
            aria-label={labels.choosePlan}
            className="sticky z-[1] -mx-4 mb-4 flex gap-1 overflow-x-auto bg-canvas px-4 py-2"
            style={{ top: stickyTop }}
          >
            {plans.map((p) => {
              const on = p.id === focused?.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => chooseFocus(p.id)}
                  className={cn(
                    "h-10 shrink-0 cursor-pointer rounded-pill border px-4 text-sm outline-none transition-[background-color,border-color,color] duration-150 focus-visible:ring-2 focus-visible:ring-accent",
                    on ? "border-accent-border bg-accent-soft font-medium text-fg" : "border-line bg-surface text-fg-secondary"
                  )}
                >
                  {p.name}
                </button>
              );
            })}
          </div>

          {focused && (
            <div className="overflow-hidden rounded-panel border border-line bg-surface">
              <div className="flex items-center justify-between gap-3 border-b border-line p-4">
                <div>
                  <div className="text-sm font-semibold text-fg">{focused.name}</div>
                  {focused.price && (
                    <div className="font-mono-num text-lg font-semibold text-fg">
                      {focused.price}
                      {focused.period && <span className="ml-1 text-xs font-normal text-fg-muted">{focused.period}</span>}
                    </div>
                  )}
                </div>
                <PlanAction plan={focused} className="h-10 px-4" />
              </div>
              {visibleGroups.map((g) => (
                <div key={g.id}>
                  <div className="border-b border-line bg-well px-4 py-2 text-[11px] font-medium text-fg-secondary">{g.label}</div>
                  <dl>
                    {g.rows.map((r) => {
                      const changed = highlightDiff && previous && !same(r.values[focused.id], r.values[previous.id]);
                      return (
                        <div key={r.id} className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 last:border-b-0">
                          <dt className="min-w-0">
                            <span className="block text-[13px] text-fg">{r.label}</span>
                            {changed && previous && (
                              <span className="mt-1 inline-block rounded-badge bg-accent-soft px-1.5 py-0.5 text-[10px] text-accent">
                                {labels.changed(previous.name)}
                              </span>
                            )}
                          </dt>
                          <dd className="inline-flex shrink-0 items-center">
                            <ValueCell value={r.values[focused.id]} labels={labels} />
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
