"use client";

import * as React from "react";
import { BookOpen, Boxes, ChevronDown, LayoutTemplate, Menu, Sparkles, Workflow } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/registry/ui/button/component";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from "@/registry/ui/navigation-menu/component";
import { Sheet, SheetBody, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/registry/ui/sheet/component";

export interface NavbarLink {
  id: string;
  label: string;
  href: string;
  description?: string;
  icon?: React.ReactNode;
}

export interface NavbarMenu {
  id: string;
  label: string;
  links: NavbarLink[];
}

export type NavbarItem = NavbarLink | NavbarMenu;

export interface NavbarBlockProps extends Omit<React.ComponentPropsWithRef<"header">, "children"> {
  /** 左侧品牌，不传用示例品牌 */
  brand?: React.ReactNode;
  /** 导航项：带 `links` 的是下拉菜单，带 `href` 的是直达链接 */
  items?: NavbarItem[];
  /** 右侧操作，窄屏时排在抽屉底部 */
  actions?: React.ReactNode;
  /**
   * 监听这个容器的滚动；不传就监听 window。
   * 传了但容器还没挂载时先不收窄，等容器出现后的下一次渲染再接上。
   */
  scrollContainer?: React.RefObject<HTMLElement | null>;
  /** 滚过多少像素后收窄，默认 24 */
  condenseAt?: number;
  /** 窄屏抽屉的标题 */
  drawerTitle?: string;
}

export const DEFAULT_NAVBAR_ITEMS: NavbarItem[] = [
  {
    id: "product",
    label: "产品",
    links: [
      { id: "workspace", label: "工作台", href: "#workspace", description: "把需求、设计和代码放在一处", icon: <Boxes /> },
      { id: "flows", label: "自动化", href: "#flows", description: "用节点串起重复的工作", icon: <Workflow /> },
      { id: "assistant", label: "智能助手", href: "#assistant", description: "在每个页面里提问和改写", icon: <Sparkles /> },
      { id: "templates", label: "模板", href: "#templates", description: "从现成的页面开始改", icon: <LayoutTemplate /> },
    ],
  },
  {
    id: "resources",
    label: "资源",
    links: [
      { id: "docs", label: "文档", href: "#docs", description: "安装、配置与接口说明", icon: <BookOpen /> },
      { id: "changelog", label: "更新记录", href: "#changelog", description: "每周发布的改动" },
    ],
  },
  { id: "pricing", label: "定价", href: "#pricing" },
  { id: "customers", label: "客户", href: "#customers" },
];

function isMenu(item: NavbarItem): item is NavbarMenu {
  return "links" in item;
}

function DefaultBrand() {
  return (
    <span className="inline-flex items-center gap-2 text-sm font-semibold tracking-tight text-fg">
      <span aria-hidden="true" className="inline-flex size-6 items-center justify-center rounded-[7px] bg-fg text-[11px] text-canvas">
        栖
      </span>
      云栖
    </span>
  );
}

function DefaultActions() {
  return (
    <>
      <Button variant="ghost" size="sm" render={<a href="#login" />}>
        登录
      </Button>
      <Button variant="dark" size="sm" render={<a href="#start" />}>
        开始使用
      </Button>
    </>
  );
}

function useCondensed(scrollContainer: NavbarBlockProps["scrollContainer"], condenseAt: number) {
  const [condensed, setCondensed] = React.useState(false);
  const bound = React.useRef<{ target: HTMLElement | Window; condenseAt: number; unbind: () => void } | null>(null);

  // 每次渲染后核对一次滚动目标：容器是条件渲染、晚于导航栏出现时，也能换过去
  React.useEffect(() => {
    const target = scrollContainer ? scrollContainer.current : window;
    if (bound.current && bound.current.target === target && bound.current.condenseAt === condenseAt) return;
    bound.current?.unbind();
    bound.current = null;
    if (!target) return;
    const read = () => (target === window ? window.scrollY : (target as HTMLElement).scrollTop);
    const update = () => setCondensed(read() > condenseAt);
    update();
    target.addEventListener("scroll", update, { passive: true });
    bound.current = { target, condenseAt, unbind: () => target.removeEventListener("scroll", update) };
  });

  React.useEffect(
    () => () => {
      bound.current?.unbind();
      bound.current = null;
    },
    []
  );

  return condensed;
}

/** 抽屉里的一组折叠菜单 */
function DrawerMenu({ menu }: { menu: NavbarMenu }) {
  const [open, setOpen] = React.useState(false);
  const panelId = React.useId();
  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="ui-focus-ring flex h-11 w-full items-center justify-between rounded-control px-2 text-sm font-medium text-fg hover:bg-well"
      >
        {menu.label}
        <ChevronDown
          aria-hidden="true"
          className={cn("size-4 text-fg-muted transition-transform duration-200 motion-reduce:transition-none", open && "rotate-180")}
        />
      </button>
      <ul id={panelId} hidden={!open} className="mb-2 space-y-0.5 pl-2">
        {menu.links.map((link) => (
          <li key={link.id}>
            <a href={link.href} className="ui-focus-ring flex flex-col rounded-control px-2 py-2 hover:bg-well">
              <span className="text-sm text-fg">{link.label}</span>
              {link.description && <span className="text-xs text-fg-muted">{link.description}</span>}
            </a>
          </li>
        ))}
      </ul>
    </li>
  );
}

/**
 * 营销导航栏：顶部透明，滚过 `condenseAt` 后收窄并加底色。
 * 宽窄按容器宽度切换（容器查询），所以放进预览窗或侧栏布局里也对。
 */
export function NavbarBlock({
  brand = <DefaultBrand />,
  items = DEFAULT_NAVBAR_ITEMS,
  actions = <DefaultActions />,
  scrollContainer,
  condenseAt = 24,
  drawerTitle = "导航",
  className,
  ...props
}: NavbarBlockProps) {
  const condensed = useCondensed(scrollContainer, condenseAt);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  /** 抽屉里点了任何链接就关上，读者能看到跳到了哪里 */
  const closeOnLink = (event: React.MouseEvent) => {
    if ((event.target as HTMLElement).closest("a")) setDrawerOpen(false);
  };

  return (
    <header
      data-slot="navbar-block"
      data-condensed={condensed ? "true" : "false"}
      className={cn(
        "@container sticky top-0 z-[var(--z-header)] w-full border-b border-transparent",
        "transition-[background-color,border-color] duration-200 motion-reduce:transition-none",
        "data-[condensed=true]:border-line data-[condensed=true]:bg-surface/80 data-[condensed=true]:backdrop-blur-md",
        className
      )}
      {...props}
    >
      <div
        className={cn(
          "mx-auto flex h-16 max-w-6xl items-center gap-4 px-4",
          "transition-[height] duration-200 motion-reduce:transition-none",
          condensed && "h-[52px]"
        )}
      >
        <div className="shrink-0">{brand}</div>

        <NavigationMenu aria-label="主导航" className="hidden flex-1 justify-center @3xl:flex">
          <NavigationMenuList>
            {items.map((item) =>
              isMenu(item) ? (
                <NavigationMenuItem key={item.id} value={item.id}>
                  <NavigationMenuTrigger size="md">{item.label}</NavigationMenuTrigger>
                  <NavigationMenuContent>
                    <ul className="grid w-full gap-1 sm:w-[460px] sm:grid-cols-2">
                      {item.links.map((link) => (
                        <li key={link.id}>
                          <NavigationMenuLink href={link.href} title={link.label} description={link.description} icon={link.icon} />
                        </li>
                      ))}
                    </ul>
                  </NavigationMenuContent>
                </NavigationMenuItem>
              ) : (
                <NavigationMenuItem key={item.id}>
                  <NavigationMenuLink variant="plain" href={item.href} className="h-control-md px-3 text-[13px]">
                    {item.label}
                  </NavigationMenuLink>
                </NavigationMenuItem>
              )
            )}
          </NavigationMenuList>
          <NavigationMenuViewport align="center" />
        </NavigationMenu>

        <div className="ml-auto hidden items-center gap-2 @3xl:flex">{actions}</div>

        <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
          <SheetTrigger
            render={<Button variant="ghost" size="icon" aria-label="打开导航" className="ml-auto @3xl:hidden" />}
          >
            <Menu aria-hidden="true" />
          </SheetTrigger>
          <SheetContent side="right" className="max-w-sm" onClick={closeOnLink}>
            <SheetHeader>
              <SheetTitle>{drawerTitle}</SheetTitle>
            </SheetHeader>
            <SheetBody>
              <nav aria-label={drawerTitle}>
                <ul className="space-y-0.5">
                  {items.map((item) =>
                    isMenu(item) ? (
                      <DrawerMenu key={item.id} menu={item} />
                    ) : (
                      <li key={item.id}>
                        <a
                          href={item.href}
                          className="ui-focus-ring flex h-11 items-center rounded-control px-2 text-sm font-medium text-fg hover:bg-well"
                        >
                          {item.label}
                        </a>
                      </li>
                    )
                  )}
                </ul>
              </nav>
            </SheetBody>
            <SheetFooter className="justify-stretch [&>*]:flex-1">{actions}</SheetFooter>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
