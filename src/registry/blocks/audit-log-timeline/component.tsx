"use client";

import * as React from "react";
import { ChevronRight, FilterX } from "lucide-react";
import { cn } from "@/lib/cn";
import { Sheet, SheetBody, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/registry/ui/sheet/component";

export type AuditTone = "default" | "success" | "warning" | "danger";

export interface AuditActor {
  id: string;
  name: string;
  avatar?: React.ReactNode;
}

export interface AuditAction {
  id: string;
  label: string;
  tone?: AuditTone;
}

export interface AuditEntry {
  id: string;
  actor: AuditActor;
  /** 对应 actions 中的编号 */
  action: string;
  /** 操作对象，如 “项目 console” */
  target: string;
  /** ISO 时间字符串 */
  timestamp: string;
  ip?: string;
  /** 变更内容；含 before 与 after 时抽屉逐字段列出差异 */
  changes?: unknown;
}

export interface AuditFilters {
  actorId: string;
  actionId: string;
  /** yyyy-mm-dd，含当天 */
  from?: string;
  to?: string;
}

export interface AuditLogTimelineProps extends Omit<React.ComponentPropsWithRef<"section">, "title"> {
  entries: AuditEntry[];
  actions: AuditAction[];
  /** 受控：筛选条件；actorId 与 actionId 为 "all" 表示不过滤 */
  filters?: AuditFilters;
  defaultFilters?: Partial<AuditFilters>;
  onFiltersChange?: (filters: AuditFilters) => void;
  /** 受控：抽屉中查看的记录 */
  selectedId?: string | null;
  onSelectedChange?: (id: string | null) => void;
  /** 时间格式化，默认 HH:mm:ss */
  formatTime?: (date: Date) => string;
  /** 日期分组标题格式化，默认 “12月1日 周二” */
  formatDay?: (date: Date) => string;
  title?: React.ReactNode;
  headingLevel?: 2 | 3;
}

const ALL = "all";
const TONE: Record<AuditTone, string> = {
  default: "bg-well text-fg-secondary",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
};
const control =
  "h-9 rounded-control border border-line-strong bg-well px-3 text-xs text-fg outline-none transition-colors focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30";

const pad = (n: number) => String(n).padStart(2, "0");
const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const defaultTime = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
const WEEK = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
const defaultDay = (d: Date) => `${d.getMonth() + 1}月${d.getDate()}日 ${WEEK[d.getDay()]}`;

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function show(v: unknown) {
  if (v === undefined) return "—";
  return typeof v === "string" ? v : JSON.stringify(v);
}

/**
 * 审计日志流：按操作人、动作类型与日期筛选，记录按天分组；点击一行在右侧抽屉查看变更详情。
 * 筛选条件与选中记录都可受控；日志表窄屏横向滚动，滚动区可用键盘聚焦。
 */
export function AuditLogTimeline({
  entries,
  actions,
  filters: filtersProp,
  defaultFilters,
  onFiltersChange,
  selectedId: selectedProp,
  onSelectedChange,
  formatTime = defaultTime,
  formatDay = defaultDay,
  title = "审计日志",
  headingLevel = 2,
  className,
  ...props
}: AuditLogTimelineProps) {
  const H = `h${headingLevel}` as "h2" | "h3";
  const id = React.useId();
  const actionById = React.useMemo(() => new Map(actions.map((a) => [a.id, a])), [actions]);
  const actors = React.useMemo(() => {
    const map = new Map<string, AuditActor>();
    entries.forEach((e) => map.set(e.actor.id, e.actor));
    return [...map.values()];
  }, [entries]);

  const [innerFilters, setInnerFilters] = React.useState<AuditFilters>({ actorId: ALL, actionId: ALL, ...defaultFilters });
  const filters = filtersProp ?? innerFilters;
  const setFilters = (patch: Partial<AuditFilters>) => {
    const next = { ...filters, ...patch };
    if (filtersProp === undefined) setInnerFilters(next);
    onFiltersChange?.(next);
  };
  const active = filters.actorId !== ALL || filters.actionId !== ALL || Boolean(filters.from) || Boolean(filters.to);

  const [innerSelected, setInnerSelected] = React.useState<string | null>(null);
  const selectedId = selectedProp !== undefined ? selectedProp : innerSelected;
  const select = (next: string | null) => {
    if (selectedProp === undefined) setInnerSelected(next);
    onSelectedChange?.(next);
  };
  // 抽屉关闭动画期间保留上一条内容
  const lastSelected = React.useRef<AuditEntry | null>(null);
  const selected = entries.find((e) => e.id === selectedId) ?? null;
  if (selected) lastSelected.current = selected;
  const shown = selected ?? lastSelected.current;

  const groups = React.useMemo(() => {
    const list = entries
      .map((e) => ({ entry: e, date: new Date(e.timestamp) }))
      .filter(({ entry, date }) => {
        if (filters.actorId !== ALL && entry.actor.id !== filters.actorId) return false;
        if (filters.actionId !== ALL && entry.action !== filters.actionId) return false;
        const key = dayKey(date);
        if (filters.from && key < filters.from) return false;
        if (filters.to && key > filters.to) return false;
        return true;
      })
      .sort((a, b) => b.date.getTime() - a.date.getTime());
    const out: { key: string; date: Date; items: typeof list }[] = [];
    for (const item of list) {
      const key = dayKey(item.date);
      const last = out[out.length - 1];
      if (last?.key === key) last.items.push(item);
      else out.push({ key, date: item.date, items: [item] });
    }
    return out;
  }, [entries, filters]);
  const total = groups.reduce((n, g) => n + g.items.length, 0);

  const diff = React.useMemo(() => {
    const c = shown?.changes;
    if (!isRecord(c) || !("before" in c || "after" in c)) return null;
    const before = isRecord(c.before) ? c.before : {};
    const after = isRecord(c.after) ? c.after : {};
    const keys = [...new Set([...Object.keys(before), ...Object.keys(after)])];
    return keys
      .map((k) => ({ key: k, before: before[k], after: after[k] }))
      .filter((r) => JSON.stringify(r.before) !== JSON.stringify(r.after));
  }, [shown]);

  const ActionBadge = ({ actionId }: { actionId: string }) => {
    const a = actionById.get(actionId);
    return (
      <span className={cn("inline-flex rounded-badge px-1.5 py-0.5 font-mono-num text-[11px] whitespace-nowrap", TONE[a?.tone ?? "default"])}>
        {a?.label ?? actionId}
      </span>
    );
  };

  return (
    <section className={cn("@container w-full", className)} {...props}>
      <div className="mx-auto min-w-0 max-w-6xl space-y-4 px-4 py-6 @3xl:py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <H className="text-lg font-semibold tracking-tight text-fg">{title}</H>
          <p aria-live="polite" className="font-mono-num text-xs text-fg-muted">
            共 {total} 条
          </p>
        </div>

        <div role="group" aria-label="筛选日志" className="grid grid-cols-2 gap-2 @3xl:flex @3xl:flex-wrap @3xl:items-end">
          <label className="space-y-1 text-[11px] text-fg-muted">
            <span className="block">操作人</span>
            <select value={filters.actorId} onChange={(e) => setFilters({ actorId: e.target.value })} className={cn(control, "w-full cursor-pointer pr-8 @3xl:w-36")}>
              <option value={ALL}>全部成员</option>
              {actors.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-[11px] text-fg-muted">
            <span className="block">动作</span>
            <select value={filters.actionId} onChange={(e) => setFilters({ actionId: e.target.value })} className={cn(control, "w-full cursor-pointer pr-8 @3xl:w-36")}>
              <option value={ALL}>全部动作</option>
              {actions.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-[11px] text-fg-muted">
            <span className="block">起始日期</span>
            <input
              type="date"
              value={filters.from ?? ""}
              max={filters.to || undefined}
              onChange={(e) => setFilters({ from: e.target.value || undefined })}
              className={cn(control, "w-full font-mono-num @3xl:w-40")}
            />
          </label>
          <label className="space-y-1 text-[11px] text-fg-muted">
            <span className="block">结束日期</span>
            <input
              type="date"
              value={filters.to ?? ""}
              min={filters.from || undefined}
              onChange={(e) => setFilters({ to: e.target.value || undefined })}
              className={cn(control, "w-full font-mono-num @3xl:w-40")}
            />
          </label>
          {active && (
            <button
              type="button"
              onClick={() => setFilters({ actorId: ALL, actionId: ALL, from: undefined, to: undefined })}
              className="col-span-2 inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] px-3 text-xs text-fg-secondary outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent @3xl:col-span-1 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-well [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg"
            >
              <FilterX aria-hidden="true" className="size-3.5" />
              清除筛选
            </button>
          )}
        </div>

        <div
          role="region"
          aria-label="审计日志表，可横向滚动"
          tabIndex={0}
          className="w-full min-w-0 overflow-x-auto overscroll-x-contain rounded-panel border border-line bg-surface outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <caption className="sr-only">审计日志，按时间倒序，点击一行查看变更详情</caption>
            <thead>
              <tr className="border-b border-line text-fg-muted">
                <th scope="col" className="w-24 px-4 py-2.5 font-medium">时间</th>
                <th scope="col" className="px-3 py-2.5 font-medium">操作人</th>
                <th scope="col" className="px-3 py-2.5 font-medium">动作</th>
                <th scope="col" className="px-3 py-2.5 font-medium">对象</th>
                <th scope="col" className="px-3 py-2.5 font-medium">来源 IP</th>
                <th scope="col" className="w-12 px-3 py-2.5">
                  <span className="sr-only">详情</span>
                </th>
              </tr>
            </thead>
            {groups.length === 0 ? (
              <tbody>
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-fg-muted">
                    没有符合条件的记录
                  </td>
                </tr>
              </tbody>
            ) : (
              groups.map((g) => (
                <tbody key={g.key}>
                  <tr className="bg-surface-2/60">
                    <th scope="colgroup" colSpan={6} className="px-4 py-1.5 text-[11px] font-medium text-fg-secondary">
                      <span className="mr-2 inline-block size-1.5 rounded-pill bg-accent align-middle" aria-hidden="true" />
                      {formatDay(g.date)}
                    </th>
                  </tr>
                  {g.items.map(({ entry, date }) => {
                    const isSel = entry.id === selectedId;
                    return (
                      <tr
                        key={entry.id}
                        onClick={() => select(entry.id)}
                        className={cn(
                          "cursor-pointer border-b border-line transition-colors last:border-b-0",
                          isSel ? "bg-accent-soft/50" : "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-hover"
                        )}
                      >
                        <td className="px-4 py-2.5 font-mono-num text-fg-secondary">
                          <time dateTime={entry.timestamp}>{formatTime(date)}</time>
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="flex items-center gap-2 whitespace-nowrap text-fg">
                            <span aria-hidden="true" className="inline-flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-pill bg-well text-[10px] text-fg-secondary">
                              {entry.actor.avatar ?? entry.actor.name.slice(0, 1)}
                            </span>
                            {entry.actor.name}
                          </span>
                        </td>
                        <td className="px-3 py-2.5">
                          <ActionBadge actionId={entry.action} />
                        </td>
                        <td className="max-w-[240px] truncate px-3 py-2.5 text-fg">{entry.target}</td>
                        <td className="px-3 py-2.5 font-mono-num text-fg-muted">{entry.ip ?? "—"}</td>
                        <td className="px-3 py-1.5 text-right">
                          <button
                            type="button"
                            aria-label={`查看 ${actionById.get(entry.action)?.label ?? entry.action} ${entry.target} 的详情`}
                            aria-haspopup="dialog"
                            onClick={(e) => {
                              e.stopPropagation();
                              select(entry.id);
                            }}
                            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-[8px] text-fg-muted outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent [@media(hover:hover)_and_(pointer:fine)]:hover:bg-well [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg"
                          >
                            <ChevronRight aria-hidden="true" className="size-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              ))
            )}
          </table>
        </div>
      </div>

      <Sheet open={selected !== null} onOpenChange={(open) => !open && select(null)}>
        <SheetContent side="right" aria-describedby={`${id}-desc`}>
          {shown && (
            <>
              <SheetHeader>
                <SheetTitle>{actionById.get(shown.action)?.label ?? shown.action}</SheetTitle>
                <SheetDescription id={`${id}-desc`}>
                  {shown.actor.name} · {shown.target}
                </SheetDescription>
              </SheetHeader>
              <SheetBody className="space-y-4">
                <dl className="grid grid-cols-[72px_1fr] gap-x-3 gap-y-2 text-xs">
                  <dt className="text-fg-muted">时间</dt>
                  <dd className="font-mono-num text-fg">
                    {formatDay(new Date(shown.timestamp))} {formatTime(new Date(shown.timestamp))}
                  </dd>
                  <dt className="text-fg-muted">动作</dt>
                  <dd>
                    <ActionBadge actionId={shown.action} />
                  </dd>
                  <dt className="text-fg-muted">来源 IP</dt>
                  <dd className="font-mono-num text-fg">{shown.ip ?? "—"}</dd>
                  <dt className="text-fg-muted">记录编号</dt>
                  <dd className="font-mono-num break-all text-fg">{shown.id}</dd>
                </dl>

                {diff && diff.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-fg">字段变更</p>
                    <ul className="divide-y divide-line rounded-well border border-line">
                      {diff.map((row) => (
                        <li key={row.key} className="space-y-1 px-3 py-2 text-xs">
                          <span className="block font-mono-num text-fg-muted">{row.key}</span>
                          <span className="flex flex-wrap items-center gap-1.5 font-mono-num">
                            <del className="rounded-[4px] bg-danger-soft px-1 text-danger">{show(row.before)}</del>
                            <span aria-hidden="true" className="text-fg-muted">→</span>
                            <ins className="rounded-[4px] bg-success-soft px-1 text-success no-underline">{show(row.after)}</ins>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {shown.changes !== undefined && (
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-fg">原始数据</p>
                    <pre
                      tabIndex={0}
                      aria-label="变更原始数据"
                      className="max-h-72 overflow-auto rounded-well border border-line-well bg-well p-3 font-mono-num text-[11px] leading-relaxed text-fg outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      {JSON.stringify(shown.changes, null, 2)}
                    </pre>
                  </div>
                )}
              </SheetBody>
            </>
          )}
        </SheetContent>
      </Sheet>
    </section>
  );
}
