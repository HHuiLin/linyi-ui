"use client";

import * as React from "react";
import {
  DataTable,
  type DataTableColumn,
  type DataTableDensity,
  type DataTableFacet,
} from "./component";

interface DeploymentRow {
  id: string;
  service: string;
  region: "华东一区" | "华北二区" | "新加坡";
  status: "运行中" | "构建中" | "已降级";
  latencyMs: number;
  requests: number;
  updatedAt: string;
}

const INITIAL_ROWS: DeploymentRow[] = [
  {
    id: "dep-01",
    service: "gateway-edge",
    region: "华东一区",
    status: "运行中",
    latencyMs: 18,
    requests: 148200,
    updatedAt: "2026-11-27 19:42",
  },
  {
    id: "dep-02",
    service: "agent-orchestrator",
    region: "华东一区",
    status: "运行中",
    latencyMs: 64,
    requests: 92410,
    updatedAt: "2026-11-27 19:30",
  },
  {
    id: "dep-03",
    service: "vector-indexer",
    region: "华北二区",
    status: "构建中",
    latencyMs: 112,
    requests: 41050,
    updatedAt: "2026-11-27 19:15",
  },
  {
    id: "dep-04",
    service: "billing-ledger",
    region: "华北二区",
    status: "运行中",
    latencyMs: 29,
    requests: 63980,
    updatedAt: "2026-11-27 18:54",
  },
  {
    id: "dep-05",
    service: "media-transcoder",
    region: "新加坡",
    status: "已降级",
    latencyMs: 248,
    requests: 19340,
    updatedAt: "2026-11-27 18:22",
  },
  {
    id: "dep-06",
    service: "registry-cdn",
    region: "新加坡",
    status: "运行中",
    latencyMs: 14,
    requests: 284120,
    updatedAt: "2026-11-27 17:48",
  },
  {
    id: "dep-07",
    service: "webhook-dispatcher",
    region: "华东一区",
    status: "运行中",
    latencyMs: 41,
    requests: 52700,
    updatedAt: "2026-11-27 17:12",
  },
];

const STATUS_STYLE: Record<DeploymentRow["status"], string> = {
  运行中: "border-success-border bg-success-soft text-success",
  构建中: "border-warning-border bg-warning-soft text-warning",
  已降级: "border-danger-border bg-danger-soft text-danger",
};

const COLUMNS: DataTableColumn<DeploymentRow>[] = [
  {
    id: "service",
    header: "服务名称",
    accessorKey: "service",
    sortable: true,
    hideable: false,
    cell: (row) => (
      <span className="font-mono-num font-medium text-fg">{row.service}</span>
    ),
  },
  {
    id: "status",
    header: "状态",
    accessorKey: "status",
    sortable: true,
    cell: (row) => (
      <span
        className={`inline-flex items-center gap-1 rounded-pill border px-2 py-0.5 text-[11px] font-medium ${STATUS_STYLE[row.status]}`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
        {row.status}
      </span>
    ),
  },
  {
    id: "region",
    header: "部署区域",
    accessorKey: "region",
    sortable: true,
  },
  {
    id: "latencyMs",
    header: "P95 延迟",
    accessorKey: "latencyMs",
    sortable: true,
    numeric: true,
    cell: (row) => <span>{row.latencyMs} ms</span>,
  },
  {
    id: "requests",
    header: "24h 请求量",
    accessorKey: "requests",
    sortable: true,
    numeric: true,
    cell: (row) => <span>{row.requests.toLocaleString()}</span>,
  },
  {
    id: "updatedAt",
    header: "更新时间",
    accessorKey: "updatedAt",
    sortable: true,
    numeric: true,
    defaultHidden: false,
    className: "text-fg-muted",
  },
];

const FACETS: DataTableFacet<DeploymentRow>[] = [
  {
    id: "status",
    label: "状态",
    accessor: (r) => r.status,
    options: [
      { value: "运行中", label: "运行中" },
      { value: "构建中", label: "构建中" },
      { value: "已降级", label: "已降级" },
    ],
  },
  {
    id: "region",
    label: "区域",
    accessor: (r) => r.region,
    options: [
      { value: "华东一区", label: "华东一区" },
      { value: "华北二区", label: "华北二区" },
      { value: "新加坡", label: "新加坡" },
    ],
  },
];

export function DataTableDemo({
  density = "default",
  loading = false,
  compact = false,
}: {
  density?: DataTableDensity;
  loading?: boolean;
  compact?: boolean;
}) {
  const [rows, setRows] = React.useState<DeploymentRow[]>(INITIAL_ROWS);
  const [statusNotice, setStatusNotice] = React.useState<string | null>(null);
  const [currentDensity, setCurrentDensity] =
    React.useState<DataTableDensity>(density);

  React.useEffect(() => {
    setCurrentDensity(density);
  }, [density]);

  return (
    <div className="w-full max-w-[760px] space-y-2">
      <DataTable
        data={rows}
        columns={compact ? COLUMNS.slice(0, 4) : COLUMNS}
        getRowId={(r) => r.id}
        facets={compact ? FACETS.slice(0, 1) : FACETS}
        pageSize={compact ? 4 : 5}
        density={compact ? "compact" : currentDensity}
        onDensityChange={setCurrentDensity}
        loading={loading}
        showDensityToggle={!compact}
        showColumnToggle={!compact}
        bulkActions={[
          {
            id: "restart",
            label: "滚动重启",
            onClick: (selected, clear) => {
              setStatusNotice(`已向 ${selected.length} 项服务下发滚动重启指令`);
              clear();
            },
          },
          {
            id: "archive",
            label: "移除选中",
            tone: "danger",
            onClick: (selected, clear) => {
              const ids = new Set(selected.map((s) => s.id));
              setRows((prev) => prev.filter((r) => !ids.has(r.id)));
              setStatusNotice(`已移除 ${selected.length} 条记录`);
              clear();
            },
          },
        ]}
      />
      {statusNotice && !compact && (
        <div className="flex items-center justify-between px-1 text-[11px] text-fg-muted">
          <span>{statusNotice}</span>
          {rows.length < INITIAL_ROWS.length && (
            <button
              type="button"
              onClick={() => {
                setRows(INITIAL_ROWS);
                setStatusNotice(null);
              }}
              className="text-accent underline-offset-2 hover:underline cursor-pointer"
            >
              恢复初始数据
            </button>
          )}
        </div>
      )}
    </div>
  );
}
