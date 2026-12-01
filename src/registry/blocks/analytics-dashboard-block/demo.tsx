"use client";

import * as React from "react";
import { Download } from "lucide-react";
import { AnalyticsDashboardBlock, type DashboardSnapshot } from "./component";
import type { DataTableColumn } from "@/registry/blocks/data-table/component";

interface PageRow {
  id: string;
  path: string;
  visits: number;
  conversion: number;
  duration: string;
}

const RANGES = [
  { id: "7d", label: "近 7 天" },
  { id: "30d", label: "近 30 天" },
  { id: "90d", label: "近 90 天" },
];

const PATHS = ["/pricing", "/docs/install", "/blocks", "/templates", "/changelog", "/components/data-table"];

// 用固定种子生成演示数据，服务端与客户端渲染一致
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function build(points: number, scale: number, seed: number, labelOf: (i: number) => string): DashboardSnapshot<PageRow> {
  const rand = seeded(seed);
  const trend = Array.from({ length: points }, (_, i) => {
    const base = scale * (0.7 + 0.3 * Math.sin(i / 2) + rand() * 0.25);
    return { label: labelOf(i), values: { visits: Math.round(base), signups: Math.round(base * 0.12) } };
  });
  const visits = trend.reduce((a, d) => a + d.values.visits, 0);
  const signups = trend.reduce((a, d) => a + d.values.signups, 0);
  const prevFactor = 0.82 + rand() * 0.3;
  return {
    kpis: [
      { id: "visits", label: "访问量", value: visits, previous: Math.round(visits * prevFactor) },
      { id: "signups", label: "注册数", value: signups, previous: Math.round(signups * (prevFactor + 0.08)) },
      {
        id: "conversion",
        label: "付费转化率",
        value: 3.2 + rand(),
        previous: 3.4,
        format: (n) => `${n.toFixed(2)}%`,
      },
      {
        id: "bounce",
        label: "跳出率",
        value: 38 + rand() * 6,
        previous: 42,
        format: (n) => `${n.toFixed(1)}%`,
        lowerIsBetter: true,
      },
    ],
    trend,
    breakdown: ["搜索", "直接", "社区", "邮件"].map((label) => ({
      label,
      values: { desktop: Math.round(visits * (0.08 + rand() * 0.12)), mobile: Math.round(visits * (0.04 + rand() * 0.08)) },
    })),
    funnel: [
      { label: "访问", value: visits },
      { label: "浏览区块", value: Math.round(visits * 0.46) },
      { label: "注册", value: signups },
      { label: "付费", value: Math.round(signups * 0.28) },
    ],
    rows: PATHS.map((path, i) => ({
      id: `${seed}-${i}`,
      path,
      visits: Math.round((visits / (i + 2)) * (0.6 + rand() * 0.4)),
      conversion: 1.5 + rand() * 4,
      duration: `${1 + Math.floor(rand() * 4)} 分 ${10 + Math.floor(rand() * 49)} 秒`,
    })),
  };
}

const DATA: Record<string, DashboardSnapshot<PageRow>> = {
  "7d": build(7, 1800, 7, (i) => ["周一", "周二", "周三", "周四", "周五", "周六", "周日"][i]),
  "30d": build(10, 5200, 30, (i) => `11/${String(3 + i * 3).padStart(2, "0")}`),
  "90d": build(12, 14000, 90, (i) => `第 ${i + 1} 周`),
};

const COLUMNS: DataTableColumn<PageRow>[] = [
  { id: "path", header: "页面", accessorKey: "path", cell: (row) => <span className="font-mono-num">{row.path}</span> },
  {
    id: "visits",
    header: "访问量",
    accessorKey: "visits",
    sortable: true,
    numeric: true,
    align: "right",
    cell: (row) => row.visits.toLocaleString("zh-CN"),
  },
  {
    id: "conversion",
    header: "转化率",
    accessorKey: "conversion",
    sortable: true,
    numeric: true,
    align: "right",
    cell: (row) => `${row.conversion.toFixed(2)}%`,
  },
  { id: "duration", header: "平均停留", accessorKey: "duration", align: "right" },
];

export function AnalyticsDashboardBlockDemo({ loading = false, compact = false }: { loading?: boolean; compact?: boolean }) {
  const [range, setRange] = React.useState("30d");
  const [loaded, setLoaded] = React.useState("30d");
  const [pending, setPending] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  // 模拟切换区间后请求接口：先压暗，600ms 后换成新数据
  const changeRange = (next: string) => {
    setRange(next);
    setPending(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setLoaded(next);
      setPending(false);
    }, 600);
  };

  return (
    <div className={compact ? "h-[420px] w-full overflow-y-auto bg-canvas" : "w-full bg-canvas"}>
      <AnalyticsDashboardBlock
        title="产品分析"
        description="数据每 10 分钟更新一次，时间按北京时间统计。"
        ranges={RANGES}
        range={range}
        onRangeChange={changeRange}
        snapshot={DATA[loaded]}
        loading={loading || pending}
        trendSeries={[
          { key: "visits", label: "访问", colorIndex: 1 },
          { key: "signups", label: "注册", colorIndex: 3 },
        ]}
        breakdownSeries={[
          { key: "desktop", label: "桌面端", colorIndex: 1 },
          { key: "mobile", label: "移动端", colorIndex: 2 },
        ]}
        columns={COLUMNS}
        getRowId={(row) => row.id}
        actions={
          <button type="button" className="ui-btn ui-btn-default h-9 gap-1.5 rounded-[8px] px-3 text-xs">
            <Download aria-hidden="true" className="size-3.5" />
            导出
          </button>
        }
      />
    </div>
  );
}
