"use client";

import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { cva, type VariantProps } from "class-variance-authority";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Filter,
  Inbox,
  Minus,
  Rows3,
  Search,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";

export type DataTableDensity = "default" | "compact";
export type SortDirection = "asc" | "desc";

export interface DataTableSortState {
  columnId: string;
  direction: SortDirection;
}

export interface DataTableColumn<TData> {
  id: string;
  header: React.ReactNode;
  headerLabel?: string;
  accessorKey?: keyof TData;
  accessorFn?: (row: TData) => unknown;
  cell?: (row: TData, value: unknown) => React.ReactNode;
  sortable?: boolean;
  sortFn?: (a: TData, b: TData) => number;
  align?: "left" | "center" | "right";
  numeric?: boolean;
  hideable?: boolean;
  defaultHidden?: boolean;
  width?: string;
  className?: string;
}

export interface DataTableFacetOption {
  value: string;
  label: string;
}

export interface DataTableFacet<TData> {
  id: string;
  label: string;
  accessor: (row: TData) => string;
  options: DataTableFacetOption[];
}

export interface DataTableBulkAction<TData> {
  id: string;
  label: string;
  tone?: "default" | "danger";
  onClick: (selectedRows: TData[], clearSelection: () => void) => void;
}

export const dataTableVariants = cva(
  "w-full rounded-[18px] border border-line-strong bg-surface text-fg shadow-panel overflow-hidden",
  {
    variants: {
      variant: {
        surface: "bg-surface",
        well: "bg-well/50",
      },
    },
    defaultVariants: {
      variant: "surface",
    },
  }
);

export interface DataTableProps<TData>
  extends Omit<React.ComponentPropsWithRef<"div">, "children">,
    VariantProps<typeof dataTableVariants> {
  data: TData[];
  columns: DataTableColumn<TData>[];
  getRowId: (row: TData) => string;
  facets?: DataTableFacet<TData>[];
  searchable?: boolean;
  searchPlaceholder?: string;
  searchFilter?: (row: TData, query: string) => boolean;
  selectable?: boolean;
  bulkActions?: DataTableBulkAction<TData>[];
  pageSize?: number;
  pageSizeOptions?: number[];
  density?: DataTableDensity;
  defaultDensity?: DataTableDensity;
  onDensityChange?: (density: DataTableDensity) => void;
  showDensityToggle?: boolean;
  showColumnToggle?: boolean;
  loading?: boolean;
  skeletonRows?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  toolbarExtra?: React.ReactNode;
  /** 表格滚动区的读屏名称，默认 “数据表格” */
  scrollLabel?: string;
}

function getColumnValue<TData>(row: TData, col: DataTableColumn<TData>): unknown {
  if (col.accessorFn) return col.accessorFn(row);
  if (col.accessorKey !== undefined) return row[col.accessorKey];
  return undefined;
}

function defaultCompare(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return -1;
  if (b === null || b === undefined) return 1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  return String(a).localeCompare(String(b), "zh-CN", { numeric: true });
}

function SelectionBox({
  checked,
  indeterminate = false,
  onChange,
  ariaLabel,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: () => void;
  ariaLabel: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? "mixed" : checked}
      aria-label={ariaLabel}
      onClick={onChange}
      className={cn(
        "inline-flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-[5px] border transition-colors cursor-pointer outline-none",
        "focus-visible:ring-2 focus-visible:ring-accent/35",
        checked || indeterminate
          ? "border-accent bg-accent text-accent-fg"
          : "border-line-strong bg-surface hover:border-fg/40"
      )}
    >
      {indeterminate ? (
        <Minus className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
      ) : checked ? (
        <Check className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
      ) : null}
    </button>
  );
}

export function DataTable<TData>({
  data,
  columns,
  getRowId,
  facets = [],
  searchable = true,
  searchPlaceholder = "按关键词检索记录...",
  searchFilter,
  selectable = true,
  bulkActions = [],
  pageSize: initialPageSize = 6,
  pageSizeOptions = [5, 6, 10, 20],
  density: controlledDensity,
  defaultDensity = "default",
  onDensityChange,
  showDensityToggle = true,
  showColumnToggle = true,
  loading = false,
  skeletonRows = 5,
  emptyTitle = "暂无符合条件的数据",
  emptyDescription = "请调整检索词或重置筛选条件后重试。",
  toolbarExtra,
  scrollLabel = "数据表格",
  variant = "surface",
  className,
  ...props
}: DataTableProps<TData>) {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [sortState, setSortState] = React.useState<DataTableSortState | null>(
    null
  );
  const [facetValues, setFacetValues] = React.useState<
    Record<string, Set<string>>
  >({});
  const [hiddenCols, setHiddenCols] = React.useState<Set<string>>(() => {
    const initial = new Set<string>();
    for (const c of columns) {
      if (c.defaultHidden) initial.add(c.id);
    }
    return initial;
  });
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(
    () => new Set()
  );
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(initialPageSize);
  const [internalDensity, setInternalDensity] =
    React.useState<DataTableDensity>(defaultDensity);

  const density = controlledDensity ?? internalDensity;
  const setDensity = (next: DataTableDensity) => {
    if (controlledDensity === undefined) setInternalDensity(next);
    onDensityChange?.(next);
  };

  const visibleColumns = React.useMemo(
    () => columns.filter((col) => !hiddenCols.has(col.id)),
    [columns, hiddenCols]
  );

  // Filter rows by search + active facets
  const filteredRows = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.filter((row) => {
      if (q) {
        if (searchFilter) {
          if (!searchFilter(row, q)) return false;
        } else {
          const matched = columns.some((col) => {
            const val = getColumnValue(row, col);
            return val !== null && val !== undefined && String(val).toLowerCase().includes(q);
          });
          if (!matched) return false;
        }
      }
      for (const facet of facets) {
        const activeSet = facetValues[facet.id];
        if (activeSet && activeSet.size > 0) {
          const val = facet.accessor(row);
          if (!activeSet.has(val)) return false;
        }
      }
      return true;
    });
  }, [data, columns, searchQuery, searchFilter, facets, facetValues]);

  // Sort filtered rows
  const sortedRows = React.useMemo(() => {
    if (!sortState) return filteredRows;
    const col = columns.find((c) => c.id === sortState.columnId);
    if (!col) return filteredRows;
    const factor = sortState.direction === "asc" ? 1 : -1;
    return [...filteredRows].sort((a, b) => {
      if (col.sortFn) return col.sortFn(a, b) * factor;
      return defaultCompare(getColumnValue(a, col), getColumnValue(b, col)) * factor;
    });
  }, [filteredRows, sortState, columns]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const safePage = Math.min(page, totalPages);

  React.useEffect(() => {
    if (page !== safePage) setPage(safePage);
  }, [page, safePage]);

  const pageRows = React.useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedRows.slice(start, start + pageSize);
  }, [sortedRows, safePage, pageSize]);

  // Facet option counts computed against full data
  const facetCounts = React.useMemo(() => {
    const map: Record<string, Record<string, number>> = {};
    for (const facet of facets) {
      const counts: Record<string, number> = {};
      for (const row of data) {
        const v = facet.accessor(row);
        counts[v] = (counts[v] ?? 0) + 1;
      }
      map[facet.id] = counts;
    }
    return map;
  }, [facets, data]);

  const toggleSort = (colId: string) => {
    setSortState((prev) => {
      if (!prev || prev.columnId !== colId) {
        return { columnId: colId, direction: "asc" };
      }
      if (prev.direction === "asc") {
        return { columnId: colId, direction: "desc" };
      }
      return null;
    });
  };

  const toggleFacetOption = (facetId: string, optionValue: string) => {
    setFacetValues((prev) => {
      const nextSet = new Set(prev[facetId] ?? []);
      if (nextSet.has(optionValue)) nextSet.delete(optionValue);
      else nextSet.add(optionValue);
      return { ...prev, [facetId]: nextSet };
    });
    setPage(1);
  };

  const activeFilterCount =
    (searchQuery.trim() ? 1 : 0) +
    Object.values(facetValues).reduce((acc, s) => acc + s.size, 0);

  const resetAllFilters = () => {
    setSearchQuery("");
    setFacetValues({});
    setPage(1);
  };

  // Selection helpers
  const pageRowIds = React.useMemo(
    () => pageRows.map(getRowId),
    [pageRows, getRowId]
  );
  const selectedOnPageCount = pageRowIds.filter((id) =>
    selectedIds.has(id)
  ).length;
  const allPageSelected =
    pageRowIds.length > 0 && selectedOnPageCount === pageRowIds.length;
  const somePageSelected =
    selectedOnPageCount > 0 && selectedOnPageCount < pageRowIds.length;

  const toggleAllPageRows = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allPageSelected) {
        for (const id of pageRowIds) next.delete(id);
      } else {
        for (const id of pageRowIds) next.add(id);
      }
      return next;
    });
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const clearSelection = () => setSelectedIds(new Set());

  const selectedRows = React.useMemo(
    () => data.filter((row) => selectedIds.has(getRowId(row))),
    [data, selectedIds, getRowId]
  );

  const rangeStart = sortedRows.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const rangeEnd = Math.min(safePage * pageSize, sortedRows.length);

  return (
    <div
      data-density={density}
      className={cn(dataTableVariants({ variant }), className)}
      {...props}
    >
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface-2/50 px-3.5 py-2.5">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          {searchable && (
            <div className="relative flex w-full min-w-[180px] max-w-[260px] items-center">
              <Search
                className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-fg-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder={searchPlaceholder}
                aria-label="搜索表格记录"
                className="h-control-sm w-full rounded-control border border-line-strong bg-surface pl-8 pr-7 text-xs text-fg placeholder:text-fg-muted outline-none transition-colors focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setPage(1);
                  }}
                  aria-label="清空搜索"
                  className="absolute right-1.5 inline-flex h-5 w-5 items-center justify-center rounded-[5px] text-fg-muted cursor-pointer hover:bg-well hover:text-fg"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

          {/* Faceted Filters */}
          {facets.map((facet) => {
            const activeSet = facetValues[facet.id] ?? new Set<string>();
            const count = activeSet.size;
            return (
              <BasePopover.Root key={facet.id}>
                <BasePopover.Trigger
                  className={cn(
                    "inline-flex h-control-sm items-center gap-1.5 rounded-control border px-2.5 text-xs transition-colors cursor-pointer outline-none",
                    "focus-visible:ring-2 focus-visible:ring-accent/25",
                    count > 0
                      ? "border-accent-border bg-accent-soft text-accent"
                      : "border-line-strong bg-surface text-fg-secondary hover:bg-surface-hover hover:text-fg"
                  )}
                >
                  <Filter className="h-3 w-3" aria-hidden="true" />
                  <span>{facet.label}</span>
                  {count > 0 && (
                    <span className="rounded-badge bg-accent px-1.5 py-0.2 font-mono-num text-[10px] text-accent-fg">
                      {count}
                    </span>
                  )}
                </BasePopover.Trigger>
                <BasePopover.Portal>
                  <BasePopover.Positioner
                    side="bottom"
                    align="start"
                    sideOffset={6}
                    className="z-[var(--z-popover)] outline-none"
                  >
                    <BasePopover.Popup className="min-w-[180px] rounded-[12px] border border-line-strong bg-surface/96 p-1.5 text-fg shadow-popover backdrop-blur-md outline-none origin-[var(--transform-origin)] transition-[opacity,transform] duration-150 data-[starting-style]:opacity-0 data-[starting-style]:scale-95 data-[ending-style]:opacity-0 data-[ending-style]:scale-95">
                      <div className="space-y-0.5">
                        {facet.options.map((opt) => {
                          const checked = activeSet.has(opt.value);
                          const optCount = facetCounts[facet.id]?.[opt.value] ?? 0;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => toggleFacetOption(facet.id, opt.value)}
                              className="flex w-full items-center justify-between gap-2 rounded-[8px] px-2 py-1.5 text-xs text-fg transition-colors cursor-pointer hover:bg-well"
                            >
                              <span className="flex items-center gap-2">
                                <span
                                  className={cn(
                                    "inline-flex h-3.5 w-3.5 items-center justify-center rounded-[4px] border",
                                    checked
                                      ? "border-accent bg-accent text-accent-fg"
                                      : "border-line-strong bg-surface"
                                  )}
                                >
                                  {checked && (
                                    <Check className="h-2.5 w-2.5" strokeWidth={2.5} aria-hidden="true" />
                                  )}
                                </span>
                                <span>{opt.label}</span>
                              </span>
                              <span className="font-mono-num text-[10px] text-fg-muted">
                                {optCount}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      {count > 0 && (
                        <div className="mt-1 border-t border-line pt-1">
                          <button
                            type="button"
                            onClick={() =>
                              setFacetValues((prev) => ({
                                ...prev,
                                [facet.id]: new Set(),
                              }))
                            }
                            className="w-full rounded-[7px] py-1 text-center text-[11px] text-fg-secondary transition-colors cursor-pointer hover:bg-well hover:text-fg"
                          >
                            清除该筛选
                          </button>
                        </div>
                      )}
                    </BasePopover.Popup>
                  </BasePopover.Positioner>
                </BasePopover.Portal>
              </BasePopover.Root>
            );
          })}

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex h-control-sm items-center gap-1 rounded-control px-2 text-xs text-fg-secondary transition-colors cursor-pointer hover:bg-well hover:text-fg"
            >
              <span>重置筛选</span>
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Right utility buttons: density + column visibility + custom slot */}
        <div className="flex items-center gap-1.5">
          {toolbarExtra}

          {showDensityToggle && (
            <button
              type="button"
              onClick={() =>
                setDensity(density === "compact" ? "default" : "compact")
              }
              title={density === "compact" ? "切换至标准密度" : "切换至紧凑密度"}
              className="inline-flex h-control-sm items-center gap-1.5 rounded-control border border-line-strong bg-surface px-2.5 text-xs text-fg-secondary transition-colors cursor-pointer hover:bg-surface-hover hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/25"
            >
              <Rows3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">
                {density === "compact" ? "紧凑" : "标准"}
              </span>
            </button>
          )}

          {showColumnToggle && (
            <BasePopover.Root>
              <BasePopover.Trigger className="inline-flex h-control-sm items-center gap-1.5 rounded-control border border-line-strong bg-surface px-2.5 text-xs text-fg-secondary transition-colors cursor-pointer hover:bg-surface-hover hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/25">
                <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">列设置</span>
              </BasePopover.Trigger>
              <BasePopover.Portal>
                <BasePopover.Positioner
                  side="bottom"
                  align="end"
                  sideOffset={6}
                  className="z-[var(--z-popover)] outline-none"
                >
                  <BasePopover.Popup className="min-w-[172px] rounded-[12px] border border-line-strong bg-surface/96 p-1.5 text-fg shadow-popover backdrop-blur-md outline-none origin-[var(--transform-origin)] transition-[opacity,transform] duration-150 data-[starting-style]:opacity-0 data-[starting-style]:scale-95 data-[ending-style]:opacity-0 data-[ending-style]:scale-95">
                    <div className="px-2 py-1 text-[10px] font-mono-num text-fg-muted">
                      显示列 ({visibleColumns.length}/{columns.length})
                    </div>
                    <div className="space-y-0.5">
                      {columns
                        .filter((c) => c.hideable !== false)
                        .map((col) => {
                          const visible = !hiddenCols.has(col.id);
                          const isOnlyLeft = visible && visibleColumns.length <= 1;
                          return (
                            <button
                              key={col.id}
                              type="button"
                              disabled={isOnlyLeft}
                              onClick={() =>
                                setHiddenCols((prev) => {
                                  const next = new Set(prev);
                                  if (next.has(col.id)) next.delete(col.id);
                                  else next.add(col.id);
                                  return next;
                                })
                              }
                              className="flex w-full items-center gap-2 rounded-[8px] px-2 py-1.5 text-xs text-fg transition-colors cursor-pointer hover:bg-well disabled:opacity-40 disabled:pointer-events-none"
                            >
                              <span
                                className={cn(
                                  "inline-flex h-3.5 w-3.5 items-center justify-center rounded-[4px] border",
                                  visible
                                    ? "border-accent bg-accent text-accent-fg"
                                    : "border-line-strong bg-surface"
                                )}
                              >
                                {visible && (
                                  <Check className="h-2.5 w-2.5" strokeWidth={2.5} aria-hidden="true" />
                                )}
                              </span>
                              <span className="truncate">
                                {col.headerLabel ??
                                  (typeof col.header === "string"
                                    ? col.header
                                    : col.id)}
                              </span>
                            </button>
                          );
                        })}
                    </div>
                  </BasePopover.Popup>
                </BasePopover.Positioner>
              </BasePopover.Portal>
            </BasePopover.Root>
          )}
        </div>
      </div>

      {/* Bulk action bar */}
      {selectable && selectedRows.length > 0 && (
        <div
          role="region"
          aria-label="批量操作栏"
          className="flex flex-wrap items-center justify-between gap-2 border-b border-accent-border bg-accent-soft/75 px-3.5 py-2 text-xs"
        >
          <div className="flex items-center gap-2">
            <span className="font-mono-num font-medium text-accent">
              已选择 {selectedRows.length} 项
            </span>
            <button
              type="button"
              onClick={clearSelection}
              className="rounded-badge px-1.5 py-0.5 text-[11px] text-fg-secondary transition-colors cursor-pointer hover:bg-surface/80 hover:text-fg"
            >
              取消选择
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {bulkActions.map((action) => (
              <button
                key={action.id}
                type="button"
                onClick={() => action.onClick(selectedRows, clearSelection)}
                className={cn(
                  "inline-flex h-7 items-center rounded-[8px] border px-2.5 text-xs font-medium transition-colors cursor-pointer",
                  action.tone === "danger"
                    ? "border-danger-border bg-danger-soft text-danger hover:bg-danger hover:text-accent-fg"
                    : "border-line-strong bg-surface text-fg hover:bg-surface-hover"
                )}
              >
                {action.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 窄屏横向滚动：容器可聚焦，键盘用户也能左右滚动 */}
      <div
        role="region"
        aria-label={scrollLabel}
        tabIndex={0}
        className="w-full overflow-x-auto overscroll-x-contain outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
      >
        <table
          className="w-full min-w-[540px] border-collapse text-left text-xs"
          aria-busy={loading || undefined}
        >
          <thead>
            <tr className="border-b border-line bg-surface-2/40 text-fg-secondary">
              {selectable && (
                <th scope="col" className="w-10 px-density-cell-x py-density-cell-y">
                  <SelectionBox
                    checked={allPageSelected}
                    indeterminate={somePageSelected}
                    onChange={toggleAllPageRows}
                    ariaLabel={allPageSelected ? "取消全选当前页" : "全选当前页"}
                  />
                </th>
              )}

              {visibleColumns.map((col) => {
                const isSorted = sortState?.columnId === col.id;
                const align = col.align ?? (col.numeric ? "right" : "left");
                const ariaSort = !col.sortable
                  ? undefined
                  : isSorted
                    ? sortState.direction === "asc"
                      ? "ascending"
                      : "descending"
                    : "none";

                return (
                  <th
                    key={col.id}
                    scope="col"
                    aria-sort={ariaSort}
                    style={col.width ? { width: col.width } : undefined}
                    className={cn(
                      "px-density-cell-x py-density-cell-y font-medium whitespace-nowrap select-none",
                      align === "right" && "text-right",
                      align === "center" && "text-center",
                      col.className
                    )}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col.id)}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-[6px] py-0.5 text-xs font-medium text-fg-secondary transition-colors cursor-pointer hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30",
                          align === "right" && "flex-row-reverse"
                        )}
                      >
                        <span>{col.header}</span>
                        {isSorted ? (
                          sortState.direction === "asc" ? (
                            <ArrowUp className="h-3 w-3 text-accent" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="h-3 w-3 text-accent" aria-hidden="true" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3 text-fg-muted/70" aria-hidden="true" />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-line">
            {loading ? (
              Array.from({ length: skeletonRows }).map((_, idx) => (
                <tr key={`skeleton-${idx}`} className="h-density-row">
                  {selectable && (
                    <td className="px-density-cell-x py-density-cell-y">
                      <span className="block h-4 w-4 animate-pulse motion-reduce:animate-none rounded-[4px] bg-well" />
                    </td>
                  )}
                  {visibleColumns.map((col) => (
                    <td
                      key={col.id}
                      className="px-density-cell-x py-density-cell-y"
                    >
                      <span
                        className={cn(
                          "block h-3.5 animate-pulse motion-reduce:animate-none rounded-badge bg-well",
                          col.numeric ? "ml-auto w-14" : "w-24"
                        )}
                      />
                    </td>
                  ))}
                </tr>
              ))
            ) : pageRows.length === 0 ? (
              <tr>
                <td
                  colSpan={visibleColumns.length + (selectable ? 1 : 0)}
                  className="px-4 py-10 text-center"
                >
                  <div className="mx-auto flex max-w-[280px] flex-col items-center gap-1.5">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-well text-fg-muted">
                      <Inbox className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="text-xs font-medium text-fg">
                      {emptyTitle}
                    </div>
                    <p className="text-[11px] text-fg-muted">{emptyDescription}</p>
                    {activeFilterCount > 0 && (
                      <button
                        type="button"
                        onClick={resetAllFilters}
                        className="mt-1.5 ui-btn h-7 px-3 text-[11px]"
                      >
                        清空全部筛选
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              pageRows.map((row) => {
                const rowId = getRowId(row);
                const isSelected = selectedIds.has(rowId);
                return (
                  <tr
                    key={rowId}
                    data-selected={isSelected || undefined}
                    className={cn(
                      "h-density-row transition-colors",
                      isSelected
                        ? "bg-accent-soft/45"
                        : "hover:bg-surface-hover/70"
                    )}
                  >
                    {selectable && (
                      <td className="px-density-cell-x py-density-cell-y">
                        <SelectionBox
                          checked={isSelected}
                          onChange={() => toggleRow(rowId)}
                          ariaLabel={`选择行 ${rowId}`}
                        />
                      </td>
                    )}
                    {visibleColumns.map((col) => {
                      const rawValue = getColumnValue(row, col);
                      const align =
                        col.align ?? (col.numeric ? "right" : "left");
                      return (
                        <td
                          key={col.id}
                          className={cn(
                            "px-density-cell-x py-density-cell-y text-fg whitespace-nowrap",
                            col.numeric && "font-mono-num tabular-nums",
                            align === "right" && "text-right",
                            align === "center" && "text-center",
                            col.className
                          )}
                        >
                          {col.cell
                            ? col.cell(row, rawValue)
                            : rawValue === null || rawValue === undefined
                              ? "—"
                              : String(rawValue)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface-2/35 px-3.5 py-2.5 text-[11px] text-fg-secondary">
        <div className="flex items-center gap-2 font-mono-num">
          <span>
            显示 {rangeStart}–{rangeEnd} / 共 {sortedRows.length} 条
          </span>
          <span className="text-fg-muted">·</span>
          <label className="inline-flex items-center gap-1.5">
            <span className="font-sans text-fg-muted">每页</span>
            <select
              aria-label="每页显示条数"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="h-6 rounded-[6px] border border-line-strong bg-surface px-1.5 font-mono-num text-[11px] text-fg outline-none cursor-pointer focus-visible:border-accent"
            >
              {pageSizeOptions.map((n) => (
                <option key={n} value={n} className="bg-surface text-fg">
                  {n}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="mr-1 font-mono-num text-fg-muted">
            第 {safePage} / {totalPages} 页
          </span>
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            aria-label="上一页"
            className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] border border-line-strong bg-surface text-fg transition-colors cursor-pointer hover:bg-surface-hover disabled:opacity-40 disabled:pointer-events-none"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            aria-label="下一页"
            className="inline-flex h-7 w-7 items-center justify-center rounded-[8px] border border-line-strong bg-surface text-fg transition-colors cursor-pointer hover:bg-surface-hover disabled:opacity-40 disabled:pointer-events-none"
          >
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
