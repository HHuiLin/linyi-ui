"use client";

import * as React from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { cn } from "@/lib/cn";
import { AreaChart, type AreaChartDatum, type AreaChartSeries } from "@/registry/motion/area-chart/component";
import { BarChart, type BarChartDatum, type BarChartSeries } from "@/registry/motion/bar-chart/component";
import { FunnelChart, type FunnelStep } from "@/registry/motion/funnel-chart/component";
import { DataTable, type DataTableColumn } from "@/registry/blocks/data-table/component";

export interface DashboardRange {
  id: string;
  label: string;
}

export interface DashboardKpi {
  id: string;
  label: string;
  value: number;
  /** 上一周期的值，用于计算环比 */
  previous?: number;
  /** 数值格式化，默认千分位 */
  format?: (value: number) => string;
  /** 数值越低越好（如跳出率、耗时），环比下降时显示为正向 */
  lowerIsBetter?: boolean;
}

export interface DashboardSnapshot<TRow> {
  /** 建议 4 个 */
  kpis: DashboardKpi[];
  trend: AreaChartDatum[];
  breakdown: BarChartDatum[];
  funnel: FunnelStep[];
  rows: TRow[];
}

export interface AnalyticsDashboardBlockProps<TRow> extends Omit<React.ComponentPropsWithRef<"section">, "title"> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  ranges: DashboardRange[];
  /** 受控：当前时间区间 */
  range?: string;
  defaultRange?: string;
  onRangeChange?: (range: string) => void;
  /** 按区间编号存放的数据，切换区间时全部图表一起更新 */
  data?: Record<string, DashboardSnapshot<TRow>>;
  /** 直接传当前区间的数据，优先于 data；适合切换后再请求接口的场景 */
  snapshot?: DashboardSnapshot<TRow>;
  /** 数据加载中：保留旧数据并压暗，表格显示骨架 */
  loading?: boolean;
  trendSeries: AreaChartSeries[];
  breakdownSeries: BarChartSeries[];
  columns: DataTableColumn<TRow>[];
  getRowId: (row: TRow) => string;
  /** 受控：漏斗高亮的步骤 */
  funnelActiveIndex?: number | null;
  onFunnelActiveChange?: (index: number | null) => void;
  /** 标题右侧操作区，如导出按钮 */
  actions?: React.ReactNode;
  chartTitles?: Partial<typeof DEFAULT_TITLES>;
  /** 图表数值格式化 */
  valueFormatter?: (value: number) => string;
  headingLevel?: 2 | 3;
}

const DEFAULT_TITLES = {
  range: "时间区间",
  trend: "访问趋势",
  breakdown: "渠道构成",
  funnel: "转化漏斗",
  table: "明细",
};

const EMPTY: DashboardSnapshot<never> = { kpis: [], trend: [], breakdown: [], funnel: [], rows: [] };
const defaultFormat = (n: number) => n.toLocaleString("zh-CN");

function Delta({ kpi }: { kpi: DashboardKpi }) {
  if (kpi.previous === undefined || kpi.previous === 0) return null;
  const ratio = (kpi.value - kpi.previous) / Math.abs(kpi.previous);
  const flat = Math.abs(ratio) < 0.0005;
  const good = flat ? null : (ratio > 0) !== Boolean(kpi.lowerIsBetter);
  const Icon = flat ? Minus : ratio > 0 ? ArrowUpRight : ArrowDownRight;
  const text = `${ratio > 0 ? "+" : ""}${(ratio * 100).toFixed(1)}%`;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-badge px-1.5 py-0.5 font-mono-num text-[11px] font-medium",
        good === null ? "bg-well text-fg-muted" : good ? "bg-success-soft text-success" : "bg-danger-soft text-danger"
      )}
    >
      <Icon aria-hidden="true" className="size-3" />
      <span className="sr-only">环比</span>
      {text}
    </span>
  );
}

/**
 * 多图联动分析看板：时间区间切换后，4 个指标卡、面积图、柱状图、漏斗图与明细表一起更新。
 * 数据、区间、加载态与漏斗高亮都可受控；明细表复用 data-table，窄屏横向滚动。
 */
export function AnalyticsDashboardBlock<TRow>({
  title,
  description,
  ranges,
  range: rangeProp,
  defaultRange,
  onRangeChange,
  data,
  snapshot,
  loading = false,
  trendSeries,
  breakdownSeries,
  columns,
  getRowId,
  funnelActiveIndex,
  onFunnelActiveChange,
  actions,
  chartTitles,
  valueFormatter,
  headingLevel = 2,
  className,
  ...props
}: AnalyticsDashboardBlockProps<TRow>) {
  const titles = { ...DEFAULT_TITLES, ...chartTitles };
  const [innerRange, setInnerRange] = React.useState(defaultRange ?? ranges[0]?.id);
  const range = rangeProp ?? innerRange;
  const current: DashboardSnapshot<TRow> = snapshot ?? (range ? data?.[range] : undefined) ?? (EMPTY as DashboardSnapshot<TRow>);
  const rangeLabel = ranges.find((r) => r.id === range)?.label ?? "";
  const Heading = `h${headingLevel}` as "h2" | "h3";
  const SubHeading = `h${headingLevel + 1}` as "h3" | "h4";

  // 切换后才播报，首屏不打断读屏
  const [announce, setAnnounce] = React.useState("");
  const selectRange = (id: string) => {
    if (id === range) return;
    if (rangeProp === undefined) setInnerRange(id);
    onRangeChange?.(id);
    setAnnounce(`已切换到${ranges.find((r) => r.id === id)?.label ?? ""}`);
  };

  const onRangeKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const i = ranges.findIndex((r) => r.id === range);
    const next = ranges[(i + (e.key === "ArrowRight" ? 1 : ranges.length - 1)) % ranges.length];
    selectRange(next.id);
    e.currentTarget.querySelector<HTMLButtonElement>(`[data-range="${next.id}"]`)?.focus();
  };

  return (
    <section className={cn("@container w-full", className)} aria-busy={loading || undefined} {...props}>
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-6 @3xl:py-8">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            {title && <Heading className="text-lg font-semibold tracking-tight text-fg @2xl:text-xl">{title}</Heading>}
            {description && <p className="mt-1 text-xs text-fg-secondary">{description}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="radiogroup"
              aria-label={titles.range}
              onKeyDown={onRangeKey}
              className="inline-flex items-center gap-0.5 rounded-[10px] border border-line bg-well p-0.5"
            >
              {ranges.map((r) => {
                const on = r.id === range;
                return (
                  <button
                    key={r.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    tabIndex={on ? 0 : -1}
                    data-range={r.id}
                    onClick={() => selectRange(r.id)}
                    className={cn(
                      "h-8 cursor-pointer rounded-[8px] px-3 text-xs outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-accent",
                      on ? "bg-surface font-medium text-fg shadow-panel" : "text-fg-secondary [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg"
                    )}
                  >
                    {r.label}
                  </button>
                );
              })}
            </div>
            {actions}
          </div>
        </header>
        <p aria-live="polite" className="sr-only">
          {announce}
        </p>

        <div className={cn("space-y-4 transition-opacity duration-200 motion-reduce:transition-none", loading && "opacity-60")}>
          <dl className="grid grid-cols-2 gap-3 @3xl:grid-cols-4">
            {current.kpis.map((kpi) => (
              <div key={kpi.id} className="min-w-0 rounded-well border border-line bg-surface p-4">
                <dt className="truncate text-xs text-fg-muted">{kpi.label}</dt>
                <dd className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="font-mono-num text-xl font-semibold tracking-tight text-fg @3xl:text-2xl">
                    {(kpi.format ?? defaultFormat)(kpi.value)}
                  </span>
                  <Delta kpi={kpi} />
                </dd>
              </div>
            ))}
          </dl>

          <div className="grid gap-4 @3xl:grid-cols-5">
            <AreaChart
              className="@3xl:col-span-3"
              title={titles.trend}
              subtitle={rangeLabel}
              data={current.trend}
              series={trendSeries}
              valueFormatter={valueFormatter}
              height={200}
            />
            <BarChart
              className="@3xl:col-span-2"
              title={titles.breakdown}
              subtitle={rangeLabel}
              data={current.breakdown}
              series={breakdownSeries}
              layout="stacked"
              valueFormatter={valueFormatter}
              height={200}
            />
          </div>

          <div className="grid gap-4 @3xl:grid-cols-5">
            <FunnelChart
              className="@3xl:col-span-2"
              title={titles.funnel}
              subtitle={rangeLabel}
              steps={current.funnel}
              valueFormatter={valueFormatter}
              activeIndex={funnelActiveIndex}
              onActiveChange={onFunnelActiveChange}
              rowHeight={38}
            />
            <div className="min-w-0 space-y-2 @3xl:col-span-3">
              <SubHeading className="px-1 text-sm font-semibold text-fg">{titles.table}</SubHeading>
              <DataTable
                data={current.rows}
                columns={columns}
                getRowId={getRowId}
                loading={loading}
                searchable={false}
                selectable={false}
                showDensityToggle={false}
                showColumnToggle={false}
                defaultDensity="compact"
                pageSize={5}
                pageSizeOptions={[5, 10]}
                scrollLabel={`${titles.table}，可横向滚动`}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
