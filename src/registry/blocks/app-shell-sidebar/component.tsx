"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, ChevronRight, ChevronsUpDown, Menu, PanelLeftClose, PanelLeftOpen, Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { INSTANT_TRANSITION, SPRING_SNAPPY } from "@/lib/motion";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger, DropdownMenuGroup } from "@/registry/ui/dropdown-menu/component";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/registry/ui/sheet/component";

export interface ShellWorkspace {
  id: string;
  name: string;
  /** 套餐或身份等补充说明 */
  description?: string;
  /** 工作区图标节点；不传时显示名称首字 */
  icon?: React.ReactNode;
}

export interface ShellNavItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  href?: string;
  /** 右侧计数或标记 */
  badge?: React.ReactNode;
  /** 下一级导航；有子项时本项只负责展开收起 */
  children?: ShellNavItem[];
}

export interface ShellNavGroup {
  id: string;
  /** 分组标题，折叠为图标栏时隐藏 */
  label?: string;
  items: ShellNavItem[];
}

export interface ShellBreadcrumb {
  label: string;
  href?: string;
}

export interface ShellUser {
  name: string;
  email?: string;
  avatar?: React.ReactNode;
}

export interface AppShellSidebarProps extends Omit<React.ComponentPropsWithRef<"div">, "children"> {
  workspaces: ShellWorkspace[];
  /** 受控：当前工作区 */
  workspaceId?: string;
  defaultWorkspaceId?: string;
  onWorkspaceChange?: (id: string) => void;
  navGroups: ShellNavGroup[];
  /** 受控：当前导航项 */
  activeItemId?: string;
  defaultActiveItemId?: string;
  /** 点击导航叶子项；可在此接管路由 */
  onNavigate?: (item: ShellNavItem, event: React.MouseEvent<HTMLElement>) => void;
  /** 受控：侧栏是否折叠为图标栏 */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** 受控：窄屏抽屉是否打开 */
  mobileOpen?: boolean;
  onMobileOpenChange?: (open: boolean) => void;
  /** 区块自身宽度小于该值时侧栏改为抽屉，默认 768 */
  mobileBreakpoint?: number;
  breadcrumbs?: ShellBreadcrumb[];
  /** 点击顶栏搜索入口；不传时不显示搜索入口 */
  onSearchOpen?: () => void;
  searchPlaceholder?: string;
  /** 搜索入口右侧的快捷键提示，如 “⌘K” */
  searchShortcut?: string;
  /** 顶栏右侧操作区 */
  headerActions?: React.ReactNode;
  /** 侧栏底部用户信息 */
  user?: ShellUser;
  children?: React.ReactNode;
  labels?: Partial<typeof DEFAULT_LABELS>;
}

const DEFAULT_LABELS = {
  nav: "主导航",
  switchWorkspace: "切换工作区",
  workspaces: "工作区",
  collapse: "收起侧栏",
  expand: "展开侧栏",
  openMenu: "打开导航",
  breadcrumb: "当前位置",
  search: "搜索",
};

function findTrail(items: ShellNavItem[], id: string | undefined, trail: string[] = []): string[] | null {
  if (!id) return null;
  for (const item of items) {
    if (item.id === id) return [...trail, item.id];
    if (item.children) {
      const found = findTrail(item.children, id, [...trail, item.id]);
      if (found) return found;
    }
  }
  return null;
}

function WorkspaceBadge({ workspace, className }: { workspace?: ShellWorkspace; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-[8px] bg-accent text-xs font-semibold text-accent-fg",
        className
      )}
    >
      {workspace?.icon ?? workspace?.name.slice(0, 1)}
    </span>
  );
}

/** 用 ResizeObserver 读取区块自身宽度，嵌在任意容器里都能正确切换窄屏形态 */
function useNarrow(ref: React.RefObject<HTMLDivElement | null>, breakpoint: number) {
  const [narrow, setNarrow] = React.useState(false);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = (width: number) => setNarrow(width > 0 && width < breakpoint);
    update(el.getBoundingClientRect().width);
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => update(entries[0].contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, breakpoint]);
  return narrow;
}

/**
 * 多级侧栏应用壳：工作区切换器、分组多级导航、可折叠图标栏、顶栏面包屑与搜索入口。
 * 区块自身宽度不足时，侧栏改为从左侧滑出的抽屉。
 */
export function AppShellSidebar({
  workspaces,
  workspaceId,
  defaultWorkspaceId,
  onWorkspaceChange,
  navGroups,
  activeItemId,
  defaultActiveItemId,
  onNavigate,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  mobileOpen: mobileOpenProp,
  onMobileOpenChange,
  mobileBreakpoint = 768,
  breadcrumbs = [],
  onSearchOpen,
  searchPlaceholder = "搜索页面与命令",
  searchShortcut,
  headerActions,
  user,
  children,
  labels: labelsProp,
  className,
  ref,
  ...props
}: AppShellSidebarProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  React.useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);
  const narrow = useNarrow(rootRef, mobileBreakpoint);

  const [innerWs, setInnerWs] = React.useState(defaultWorkspaceId ?? workspaces[0]?.id);
  const currentWsId = workspaceId ?? innerWs;
  const currentWs = workspaces.find((w) => w.id === currentWsId) ?? workspaces[0];

  const [innerActive, setInnerActive] = React.useState(defaultActiveItemId);
  const activeId = activeItemId ?? innerActive;

  const [innerCollapsed, setInnerCollapsed] = React.useState(defaultCollapsed);
  const collapsed = !narrow && (collapsedProp ?? innerCollapsed);

  const [innerMobileOpen, setInnerMobileOpen] = React.useState(false);
  const mobileOpen = narrow && (mobileOpenProp ?? innerMobileOpen);
  const setMobileOpen = (open: boolean) => {
    if (mobileOpenProp === undefined) setInnerMobileOpen(open);
    onMobileOpenChange?.(open);
  };

  const allItems = React.useMemo(() => navGroups.flatMap((g) => g.items), [navGroups]);
  const activeTrail = React.useMemo(() => findTrail(allItems, activeId) ?? [], [allItems, activeId]);
  const [expanded, setExpanded] = React.useState<Set<string>>(() => new Set(activeTrail.slice(0, -1)));

  // 当前项变化时，自动展开它所在的上级
  React.useEffect(() => {
    if (activeTrail.length < 2) return;
    setExpanded((prev) => {
      const missing = activeTrail.slice(0, -1).filter((id) => !prev.has(id));
      if (missing.length === 0) return prev;
      const next = new Set(prev);
      missing.forEach((id) => next.add(id));
      return next;
    });
  }, [activeTrail]);

  const toggleCollapsed = () => {
    const next = !collapsed;
    if (collapsedProp === undefined) setInnerCollapsed(next);
    onCollapsedChange?.(next);
  };

  const chooseWorkspace = (id: string) => {
    if (workspaceId === undefined) setInnerWs(id);
    onWorkspaceChange?.(id);
  };

  const navigate = (item: ShellNavItem, event: React.MouseEvent<HTMLElement>) => {
    if (activeItemId === undefined) setInnerActive(item.id);
    onNavigate?.(item, event);
    if (narrow) setMobileOpen(false);
  };

  const toggleBranch = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const rail = collapsed;
  const navSliderId = React.useId();
  const reduce = !!useReducedMotion();

  const renderItem = (item: ShellNavItem, depth: number): React.ReactNode => {
    const hasChildren = Boolean(item.children?.length);
    const isActive = item.id === activeId;
    const inTrail = activeTrail.includes(item.id);
    const open = expanded.has(item.id);
    const base = cn(
      "group/nav relative flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-[8px] text-left text-[13px] outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-accent",
      rail ? "justify-center px-0" : depth > 0 ? "pl-9 pr-2.5" : "px-2.5",
      isActive
        ? "font-medium text-fg"
        : cn(
            inTrail ? "text-fg" : "text-fg-secondary",
            "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-well [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg"
          )
    );
    const highlight = isActive ? (
      <motion.span
        layoutId={navSliderId}
        data-shell-slider=""
        transition={reduce ? INSTANT_TRANSITION : SPRING_SNAPPY}
        className="pointer-events-none absolute inset-0 rounded-[8px] bg-surface shadow-panel ring-1 ring-line"
      />
    ) : null;
    const icon = item.icon ? (
      <span aria-hidden="true" className="inline-flex size-4 shrink-0 items-center justify-center [&>svg]:size-4">
        {item.icon}
      </span>
    ) : depth === 0 ? (
      <span aria-hidden="true" className="inline-flex size-4 shrink-0 items-center justify-center text-[11px] font-semibold">
        {item.label.slice(0, 1)}
      </span>
    ) : null;
    const text = !rail && <span className="min-w-0 flex-1 truncate">{item.label}</span>;
    const badge =
      !rail && item.badge !== undefined ? (
        <span className="shrink-0 rounded-badge bg-well px-1.5 py-px font-mono-num text-[10px] text-fg-muted">{item.badge}</span>
      ) : null;

    if (hasChildren) {
      // 图标栏状态下，带子项的条目点击后展开侧栏并打开该分支
      const onClick = () => {
        if (rail) {
          if (collapsedProp === undefined) setInnerCollapsed(false);
          onCollapsedChange?.(false);
          setExpanded((prev) => new Set(prev).add(item.id));
          return;
        }
        toggleBranch(item.id);
      };
      return (
        <li key={item.id}>
          <button
            type="button"
            aria-expanded={rail ? undefined : open}
            aria-label={rail ? item.label : undefined}
            title={rail ? item.label : undefined}
            onClick={onClick}
            className={base}
          >
            {icon}
            {text}
            {badge}
            {!rail && (
              <ChevronRight
                aria-hidden="true"
                className={cn(
                  "size-3.5 shrink-0 text-fg-muted transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                  open && "rotate-90"
                )}
              />
            )}
          </button>
          {!rail && open && (
            <ul role="list" className="mt-0.5 space-y-0.5">
              {item.children!.map((child) => renderItem(child, depth + 1))}
            </ul>
          )}
        </li>
      );
    }

    const common = {
      "aria-current": isActive ? ("page" as const) : undefined,
      "aria-label": rail ? item.label : undefined,
      title: rail ? item.label : undefined,
      className: base,
    };
    return (
      <li key={item.id}>
        {item.href ? (
          <a href={item.href} {...common} onClick={(e) => navigate(item, e)}>
            {highlight}
            <span className={cn("relative z-10 flex min-w-0 items-center gap-2.5", !rail && "flex-1")}>
              {icon}
              {text}
              {badge}
            </span>
          </a>
        ) : (
          <button type="button" {...common} onClick={(e) => navigate(item, e)}>
            {highlight}
            <span className={cn("relative z-10 flex min-w-0 items-center gap-2.5", !rail && "flex-1")}>
              {icon}
              {text}
              {badge}
            </span>
          </button>
        )}
      </li>
    );
  };

  const workspaceSwitcher = (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${labels.switchWorkspace}，当前为 ${currentWs?.name ?? ""}`}
        title={rail ? currentWs?.name : undefined}
        className={cn(
          "flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-[10px] text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent [@media(hover:hover)_and_(pointer:fine)]:hover:bg-well",
          rail ? "justify-center p-1" : "px-2 py-1.5"
        )}
      >
        <WorkspaceBadge workspace={currentWs} />
        {!rail && (
          <>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-semibold text-fg">{currentWs?.name}</span>
              {currentWs?.description && (
                <span className="block truncate text-[11px] text-fg-muted">{currentWs.description}</span>
              )}
            </span>
            <ChevronsUpDown aria-hidden="true" className="size-3.5 shrink-0 text-fg-muted" />
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-[220px]">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{labels.workspaces}</DropdownMenuLabel>
          {workspaces.map((ws) => (
            <DropdownMenuItem key={ws.id} onClick={() => chooseWorkspace(ws.id)}>
              <span className="flex min-w-0 items-center gap-2.5">
                <WorkspaceBadge workspace={ws} className="size-6 text-[11px]" />
                <span className="min-w-0">
                  <span className="block truncate">{ws.name}</span>
                  {ws.description && <span className="block truncate text-[10px] text-fg-muted">{ws.description}</span>}
                </span>
              </span>
              {ws.id === currentWs?.id && (
                <span className="inline-flex shrink-0 items-center">
                  <Check aria-hidden="true" className="size-3.5 text-accent" />
                  <span className="sr-only">当前</span>
                </span>
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const sidebarBody = (
    <div className={cn("flex h-full min-h-0 flex-col", narrow && "pt-12 pl-[max(0px,env(safe-area-inset-left))]")}>
      <div className={cn("shrink-0 border-b border-line", rail ? "p-2" : "p-2.5")}>{workspaceSwitcher}</div>
      <nav aria-label={labels.nav} className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain", rail ? "p-2" : "p-2.5")}>
        {navGroups.map((group, gi) => (
          <div key={group.id} className={cn(gi > 0 && "mt-4")}>
            {group.label && !rail && (
              <p aria-hidden="true" className="mb-1 px-2.5 font-mono-num text-[10px] tracking-wide text-fg-muted">
                {group.label}
              </p>
            )}
            {group.label && rail && gi > 0 && <div aria-hidden="true" className="mx-2 mb-2 h-px bg-line" />}
            <ul role="list" aria-label={group.label} className="space-y-0.5">
              {group.items.map((item) => renderItem(item, 0))}
            </ul>
          </div>
        ))}
      </nav>
      {user && (
        <div className={cn("flex shrink-0 items-center gap-2.5 border-t border-line", rail ? "justify-center p-2" : "p-3")}>
          <span
            aria-hidden={rail ? undefined : true}
            title={rail ? user.name : undefined}
            className="inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-pill bg-well text-xs font-medium text-fg-secondary"
          >
            {user.avatar ?? user.name.slice(0, 1)}
          </span>
          {rail ? (
            <span className="sr-only">{user.name}</span>
          ) : (
            <span className="min-w-0">
              <span className="block truncate text-xs font-medium text-fg">{user.name}</span>
              {user.email && <span className="block truncate text-[11px] text-fg-muted">{user.email}</span>}
            </span>
          )}
        </div>
      )}
    </div>
  );

  return (
    <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
    <div
      ref={rootRef}
      className={cn("flex h-full min-h-0 w-full overflow-hidden bg-canvas text-fg", className)}
      {...props}
    >
      {!narrow && (
        <aside
          className={cn(
            "flex h-full shrink-0 flex-col border-r border-line bg-surface-2",
            rail ? "w-16" : "w-60"
          )}
        >
          {sidebarBody}
        </aside>
      )}

      {narrow && (
        <SheetContent side="left" className="w-[280px] max-w-[85vw] bg-surface-2 p-0">
          <SheetTitle className="sr-only">{labels.nav}</SheetTitle>
          {sidebarBody}
        </SheetContent>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line bg-surface px-3">
          {narrow ? (
            <SheetTrigger
              aria-label={labels.openMenu}
              className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-fg-secondary outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent [@media(hover:hover)_and_(pointer:fine)]:hover:bg-well"
            >
              <Menu aria-hidden="true" className="size-4" />
            </SheetTrigger>
          ) : (
            <button
              type="button"
              aria-label={collapsed ? labels.expand : labels.collapse}
              aria-pressed={collapsed}
              onClick={toggleCollapsed}
              className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-fg-secondary outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent [@media(hover:hover)_and_(pointer:fine)]:hover:bg-well"
            >
              {collapsed ? <PanelLeftOpen aria-hidden="true" className="size-4" /> : <PanelLeftClose aria-hidden="true" className="size-4" />}
            </button>
          )}

          {breadcrumbs.length > 0 && (
            <nav aria-label={labels.breadcrumb} className="min-w-0 flex-1">
              <ol className="flex min-w-0 items-center gap-1 text-[13px]">
                {breadcrumbs.map((crumb, i) => {
                  const last = i === breadcrumbs.length - 1;
                  // 窄屏只留最后两级，避免顶栏换行
                  const hideOnNarrow = narrow && i < breadcrumbs.length - 2;
                  return (
                    <li key={`${crumb.label}-${i}`} className={cn("flex min-w-0 items-center gap-1", hideOnNarrow && "hidden")}>
                      {crumb.href && !last ? (
                        <a
                          href={crumb.href}
                          className="truncate rounded-[4px] text-fg-secondary outline-none focus-visible:ring-2 focus-visible:ring-accent [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg"
                        >
                          {crumb.label}
                        </a>
                      ) : (
                        <span aria-current={last ? "page" : undefined} className={cn("truncate", last ? "font-medium text-fg" : "text-fg-secondary")}>
                          {crumb.label}
                        </span>
                      )}
                      {!last && <ChevronRight aria-hidden="true" className="size-3.5 shrink-0 text-fg-muted" />}
                    </li>
                  );
                })}
              </ol>
            </nav>
          )}
          {breadcrumbs.length === 0 && <div className="flex-1" />}

          {onSearchOpen && (
            <button
              type="button"
              onClick={onSearchOpen}
              aria-label={labels.search}
              aria-keyshortcuts={searchShortcut === "⌘K" ? "Meta+K" : undefined}
              className={cn(
                "inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-[8px] border border-line bg-well text-xs text-fg-muted outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg",
                narrow ? "w-9 justify-center" : "w-56 px-2.5"
              )}
            >
              <Search aria-hidden="true" className="size-3.5 shrink-0" />
              {!narrow && (
                <>
                  <span className="flex-1 truncate text-left">{searchPlaceholder}</span>
                  {searchShortcut && (
                    <kbd className="rounded-[4px] border border-line bg-surface px-1 font-mono-num text-[10px]">{searchShortcut}</kbd>
                  )}
                </>
              )}
            </button>
          )}
          {headerActions && <div className="flex shrink-0 items-center gap-1">{headerActions}</div>}
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
      </div>
    </div>
    </Sheet>
  );
}

