"use client";

import * as React from "react";
import { useReducedMotionConfig } from "motion/react";
import { Clock, Gauge, Rocket, Users } from "lucide-react";
import { cn } from "@/lib/cn";
import { NumberTicker } from "@/registry/motion/number-ticker/component";

export interface StatItem {
  id: string;
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  label: string;
  /** 标签下的一句说明 */
  note?: string;
  icon?: React.ReactNode;
  /** 走势点，少于 2 个不画线 */
  trend?: number[];
}

export interface StatsSectionProps extends Omit<React.ComponentPropsWithRef<"section">, "title"> {
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  headingAs?: "h2" | "h3";
  /** 指标，不传用示例指标 */
  items?: StatItem[];
  /** 数据截至日期，渲染成「数据截至 …」 */
  asOf?: string;
  /** 数字格式的地区，默认 en-US（千分位逗号） */
  locale?: string;
}

export const DEFAULT_STATS: StatItem[] = [
  { id: "teams", value: 3218, label: "在用团队", note: "过去 30 天有登录的团队", icon: <Users />, trend: [12, 14, 13, 17, 19, 22, 24, 27] },
  { id: "uptime", value: 99.98, decimals: 2, suffix: "%", label: "近一年可用性", note: "按分钟统计，含计划维护", icon: <Gauge />, trend: [99.9, 99.95, 99.97, 99.96, 99.99, 99.98] },
  { id: "deploys", value: 1.2, decimals: 1, suffix: " 亿", label: "累计部署", note: "自上线以来", icon: <Rocket />, trend: [2, 3, 5, 8, 11, 15, 19, 24] },
  { id: "latency", value: 38, suffix: "ms", label: "中位响应", note: "按 P50 统计", icon: <Clock />, trend: [61, 55, 52, 47, 44, 41, 39, 38] },
];

/** 分节通则的标题区 */
function SectionHeader({
  eyebrow,
  title,
  description,
  headingAs: Heading = "h2",
}: Pick<StatsSectionProps, "eyebrow" | "title" | "description" | "headingAs">) {
  if (!eyebrow && !title && !description) return null;
  return (
    <header className="mx-auto mb-10 max-w-2xl text-center">
      {eyebrow && <p className="mb-3 font-mono-num text-[11px] text-fg-muted">{eyebrow}</p>}
      {title && <Heading className="text-balance text-2xl font-semibold tracking-tight text-fg @2xl:text-3xl">{title}</Heading>}
      {description && <p className="mt-3 text-pretty text-sm leading-relaxed text-fg-secondary">{description}</p>}
    </header>
  );
}

/** 手画的小走势线：等距取点，按最小最大值归一 */
function Trend({ points, label }: { points: number[]; label: string }) {
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const coords = points.map((p, i) => [(i / (points.length - 1)) * 100, 28 - ((p - min) / span) * 24] as const);
  const line = coords.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
  const area = `0,32 ${line} 100,32`;
  return (
    <svg role="img" aria-label={`${label}走势`} viewBox="0 0 100 32" preserveAspectRatio="none" className="mt-4 h-10 w-full text-accent">
      <polygon points={area} className="fill-current opacity-10" />
      <polyline points={line} fill="none" stroke="currentColor" strokeWidth={1.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

/**
 * 数据统计分节：进入视口后数字滚到位，只滚一次；每个数字另有一段读屏用的最终值。
 * 减弱动效时直接显示最终值。
 */
export function StatsSection({
  eyebrow = "数据",
  title = "这些数字，每月更新一次。",
  description = "口径写在每张卡片下面，截至日期在最底部。",
  headingAs,
  items = DEFAULT_STATS,
  asOf,
  locale = "en-US",
  className,
  ...props
}: StatsSectionProps) {
  const reduced = useReducedMotionConfig();
  const listRef = React.useRef<HTMLDListElement>(null);
  const [inView, setInView] = React.useState(false);

  React.useEffect(() => {
    const el = listRef.current;
    if (!el || inView) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [inView]);

  const format = (item: StatItem) =>
    `${item.prefix ?? ""}${new Intl.NumberFormat(locale, {
      minimumFractionDigits: item.decimals ?? 0,
      maximumFractionDigits: item.decimals ?? 0,
    }).format(item.value)}${item.suffix ?? ""}`;

  const columns = items.length >= 4 ? "@3xl:grid-cols-4" : items.length === 3 ? "@3xl:grid-cols-3" : "@3xl:grid-cols-2";

  return (
    <section data-slot="stats-section" className={cn("@container w-full", className)} {...props}>
      <div className="mx-auto max-w-6xl px-4 py-14 @3xl:py-20">
        <SectionHeader eyebrow={eyebrow} title={title} description={description} headingAs={headingAs} />

        <dl ref={listRef} className={cn("grid grid-cols-1 gap-3 @md:grid-cols-2", columns)}>
          {items.map((item) => (
            <div key={item.id} className="flex flex-col rounded-panel border border-line bg-surface p-5 @3xl:p-6">
              <dt>
                {item.icon && (
                  <span
                    aria-hidden="true"
                    className="mb-4 inline-flex size-8 items-center justify-center rounded-well bg-well text-fg-secondary [&_svg]:size-4"
                  >
                    {item.icon}
                  </span>
                )}
                <span className="block text-sm font-medium text-fg">{item.label}</span>
                {item.note && <span className="mt-1 block text-xs leading-relaxed text-fg-muted">{item.note}</span>}
              </dt>
              <dd className="mt-auto pt-6">
                <span data-slot="stat-final" className="sr-only">
                  {format(item)}
                </span>
                <span data-slot="stat-value" aria-hidden="true" className="block text-3xl font-semibold tracking-tight text-fg @3xl:text-4xl">
                  <NumberTicker
                    value={inView || reduced ? item.value : 0}
                    prefix={item.prefix}
                    suffix={item.suffix}
                    decimals={item.decimals}
                    locale={locale}
                    className="tabular-nums"
                  />
                </span>
                {item.trend && item.trend.length >= 2 && <Trend points={item.trend} label={item.label} />}
              </dd>
            </div>
          ))}
        </dl>

        {asOf && <p className="mt-6 text-center font-mono-num text-[11px] text-fg-muted">数据截至 {asOf}</p>}
      </div>
    </section>
  );
}
