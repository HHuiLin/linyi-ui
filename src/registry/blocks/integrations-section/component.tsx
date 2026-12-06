"use client";

import * as React from "react";
import { ArrowUpRight, Bell, Calendar, Cloud, Database, FileText, Mail, MessageSquare, Plus, Search, ShieldCheck, Webhook } from "lucide-react";
import { cn } from "@/lib/cn";
import { Input } from "@/registry/ui/input/component";

export interface IntegrationItem {
  id: string;
  name: string;
  /** 对应 `categories` 里的 id */
  category: string;
  description: string;
  icon: React.ReactNode;
  /** 有链接时展开后多一个「查看详情」 */
  href?: string;
}

export interface IntegrationCategory {
  id: string;
  label: string;
}

export interface IntegrationsRequestAction {
  label: string;
  href?: string;
  onClick?: () => void;
  /** 方格里的一句说明 */
  note?: string;
}

export interface IntegrationsSectionProps extends Omit<React.ComponentPropsWithRef<"section">, "title"> {
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  headingAs?: "h2" | "h3";
  /** 集成，不传用示例集成 */
  items?: IntegrationItem[];
  /** 类别筛选，不传用示例类别 */
  categories?: IntegrationCategory[];
  /** 最后一格「申请接入」，传 null 不显示 */
  requestAction?: IntegrationsRequestAction | null;
  placeholder?: string;
  emptyText?: string;
}

export const DEFAULT_INTEGRATION_CATEGORIES: IntegrationCategory[] = [
  { id: "data", label: "数据" },
  { id: "message", label: "消息" },
  { id: "office", label: "办公" },
  { id: "dev", label: "开发" },
];

export const DEFAULT_INTEGRATIONS: IntegrationItem[] = [
  { id: "yunqi-store", name: "云栖存储", category: "data", description: "把附件和导出文件同步到对象存储。", icon: <Cloud />, href: "#yunqi-store" },
  { id: "beiming-db", name: "北冥数据库", category: "data", description: "按表同步记录，改动双向回写。", icon: <Database /> },
  { id: "qingniao", name: "青鸟消息", category: "message", description: "把审批和提醒推到群聊里。", icon: <MessageSquare /> },
  { id: "liuyun-mail", name: "流云邮件", category: "message", description: "用模板发通知邮件，退信自动标记。", icon: <Mail /> },
  { id: "xiangyun-bell", name: "祥云推送", category: "message", description: "手机和桌面同时提醒。", icon: <Bell /> },
  { id: "shiguang", name: "时光日历", category: "office", description: "截止日期写进团队日历。", icon: <Calendar /> },
  { id: "moji-docs", name: "墨迹文档", category: "office", description: "在文档里嵌入实时看板。", icon: <FileText /> },
  { id: "hook", name: "通用回调", category: "dev", description: "任意事件触发时向你的地址发请求。", icon: <Webhook /> },
  { id: "sso", name: "单点登录", category: "dev", description: "用公司账号登录，离职自动停用。", icon: <ShieldCheck /> },
];

const DEFAULT_REQUEST: IntegrationsRequestAction = { label: "申请接入", href: "#request" };

/** 分节通则的标题区 */
function SectionHeader({
  eyebrow,
  title,
  description,
  headingAs: Heading = "h2",
}: Pick<IntegrationsSectionProps, "eyebrow" | "title" | "description" | "headingAs">) {
  if (!eyebrow && !title && !description) return null;
  return (
    <header className="mx-auto mb-10 max-w-2xl text-center">
      {eyebrow && <p className="mb-3 font-mono-num text-[11px] text-fg-muted">{eyebrow}</p>}
      {title && <Heading className="text-balance text-2xl font-semibold tracking-tight text-fg @2xl:text-3xl">{title}</Heading>}
      {description && <p className="mt-3 text-pretty text-sm leading-relaxed text-fg-secondary">{description}</p>}
    </header>
  );
}

function RequestLink({ action, className, children }: { action: IntegrationsRequestAction; className?: string; children?: React.ReactNode }) {
  const content = children ?? action.label;
  return action.href ? (
    <a href={action.href} onClick={action.onClick} className={className}>
      {content}
    </a>
  ) : (
    <button type="button" onClick={action.onClick} className={className}>
      {content}
    </button>
  );
}

function Tile({ item, categoryLabel }: { item: IntegrationItem; categoryLabel?: string }) {
  const [open, setOpen] = React.useState(false);
  const descId = React.useId();
  /** 指针悬停只是预览（只在能悬停的设备上生效）；展开状态只认 `open`，和 aria-expanded 一致 */
  const reveal =
    "group-hover/tile:opacity-100 group-hover/tile:translate-y-0 group-data-[open=true]/tile:opacity-100 group-data-[open=true]/tile:translate-y-0";
  const conceal = "group-hover/tile:opacity-0 group-data-[open=true]/tile:opacity-0";
  return (
    <li className="relative">
      <button
        type="button"
        data-open={open ? "true" : "false"}
        aria-expanded={open}
        aria-controls={descId}
        aria-describedby={descId}
        onClick={() => setOpen((v) => !v)}
        className="ui-focus-ring group/tile flex h-full min-h-[148px] w-full flex-col items-start rounded-panel border border-line bg-surface p-4 text-left transition-colors hover:border-line-strong data-[open=true]:border-line-strong motion-reduce:transition-none"
      >
        <span aria-hidden="true" className="inline-flex size-9 items-center justify-center rounded-well bg-well text-fg-secondary [&_svg]:size-4">
          {item.icon}
        </span>
        <span className="mt-auto pt-4 text-sm font-medium text-fg">{item.name}</span>
        <span aria-hidden="true" className="mt-0.5 grid min-h-[2.5rem] w-full">
          <span className={cn("[grid-area:1/1] text-xs text-fg-muted transition-opacity duration-200 motion-reduce:transition-none", conceal)}>
            {categoryLabel}
          </span>
          <span
            id={descId}
            className={cn(
              "[grid-area:1/1] translate-y-1 text-xs leading-relaxed text-fg-secondary opacity-0",
              "transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:translate-y-0 motion-reduce:transition-none",
              reveal
            )}
          >
            {item.description}
          </span>
        </span>
      </button>
      {item.href && (
        <a
          href={item.href}
          aria-label={`查看${item.name}详情`}
          className="ui-focus-ring absolute right-3 top-3 inline-flex size-7 items-center justify-center rounded-pill text-fg-muted transition-colors hover:bg-well hover:text-fg"
        >
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </a>
      )}
    </li>
  );
}

/**
 * 集成分节：方格按类别筛选、能搜索；悬停或聚焦时翻出说明，触屏点按翻出。
 * 最后一格是「申请接入」，没有匹配时空状态里也给这个入口。
 */
export function IntegrationsSection({
  eyebrow,
  title = "接上你正在用的工具。",
  description,
  headingAs,
  items = DEFAULT_INTEGRATIONS,
  categories = DEFAULT_INTEGRATION_CATEGORIES,
  requestAction = DEFAULT_REQUEST,
  placeholder = "搜索集成",
  emptyText = "没有匹配的集成",
  className,
  ...props
}: IntegrationsSectionProps) {
  const [category, setCategory] = React.useState("all");
  const [query, setQuery] = React.useState("");
  const listId = React.useId();
  const searchRef = React.useRef<HTMLInputElement>(null);
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const labels = React.useMemo(() => new Map(categories.map((c) => [c.id, c.label])), [categories]);

  const q = query.trim().toLowerCase();
  const visible = items.filter(
    (item) =>
      (category === "all" || item.category === category) &&
      (!q || item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q))
  );

  const tabs = [{ id: "all", label: "全部" }, ...categories];
  const countOf = (id: string) => (id === "all" ? items.length : items.filter((i) => i.category === id).length);

  const onTabKeyDown = (event: React.KeyboardEvent, index: number) => {
    const last = tabs.length - 1;
    const next =
      event.key === "ArrowRight" ? (index === last ? 0 : index + 1)
      : event.key === "ArrowLeft" ? (index === 0 ? last : index - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : -1;
    if (next < 0) return;
    event.preventDefault();
    setCategory(tabs[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <section data-slot="integrations-section" className={cn("@container w-full", className)} {...props}>
      <div className="mx-auto max-w-6xl px-4 py-14 @3xl:py-20">
        <SectionHeader eyebrow={eyebrow} title={title} description={description} headingAs={headingAs} />

        <div className="mb-6 flex flex-col gap-3 @2xl:flex-row @2xl:items-center">
          <div
            role="tablist"
            aria-label="集成类别"
            className="-mx-1 flex min-w-0 flex-1 gap-1 overflow-x-auto px-1 py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {tabs.map((tab, index) => {
              const selected = tab.id === category;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  type="button"
                  id={`${listId}-tab-${tab.id}`}
                  role="tab"
                  aria-selected={selected}
                  aria-controls={listId}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setCategory(tab.id)}
                  onKeyDown={(e) => onTabKeyDown(e, index)}
                  className={cn(
                    "ui-focus-ring inline-flex h-8 shrink-0 items-center gap-1.5 rounded-pill border px-3 text-xs transition-colors motion-reduce:transition-none",
                    selected
                      ? "border-fg bg-fg text-canvas"
                      : "border-line bg-surface text-fg-secondary hover:border-line-strong hover:text-fg"
                  )}
                >
                  {tab.label}
                  <span aria-hidden="true" className={cn("font-mono-num text-[10px]", selected ? "text-canvas/70" : "text-fg-muted")}>
                    {countOf(tab.id)}
                  </span>
                </button>
              );
            })}
          </div>
          <Input
            ref={searchRef}
            type="search"
            aria-label={placeholder}
            placeholder={placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            leading={<Search className="size-3.5 text-fg-muted" aria-hidden="true" />}
            containerClassName="@2xl:w-60 @2xl:shrink-0"
          />
        </div>

        <p className="sr-only" aria-live="polite">
          共 {visible.length} 个
        </p>

        <div id={listId} role="tabpanel" aria-labelledby={`${listId}-tab-${category}`}>
          {visible.length > 0 ? (
            <ul className="grid grid-cols-2 gap-3 @2xl:grid-cols-3 @4xl:grid-cols-4">
              {visible.map((item) => (
                <Tile key={item.id} item={item} categoryLabel={labels.get(item.category)} />
              ))}
              {requestAction && (
                <li>
                  <RequestLink
                    action={requestAction}
                    className="ui-focus-ring flex h-full min-h-[132px] w-full flex-col items-start rounded-panel border border-dashed border-line p-4 text-left transition-colors hover:border-line-strong motion-reduce:transition-none"
                  >
                    <span aria-hidden="true" className="inline-flex size-9 items-center justify-center rounded-well border border-dashed border-line text-fg-muted">
                      <Plus className="size-4" />
                    </span>
                    <span className="mt-auto pt-4 text-sm font-medium text-fg">{requestAction.label}</span>
                    {requestAction.note && <span className="text-xs text-fg-muted">{requestAction.note}</span>}
                  </RequestLink>
                </li>
              )}
            </ul>
          ) : (
            <div className="rounded-panel border border-dashed border-line p-8 text-center">
              <p className="text-sm text-fg-secondary">{emptyText}</p>
              <div className="mt-3 flex items-center justify-center gap-4 text-sm font-medium">
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setCategory("all");
                    searchRef.current?.focus();
                  }}
                  className="ui-focus-ring rounded-control text-fg-secondary hover:text-fg"
                >
                  清空筛选
                </button>
                {requestAction && <RequestLink action={requestAction} className="ui-focus-ring rounded-control text-accent hover:underline" />}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
