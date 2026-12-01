"use client";

import * as React from "react";
import { Blocks, BookOpen, Bot, LayoutTemplate, Palette } from "lucide-react";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
  type NavigationMenuTriggerProps,
  type NavigationMenuViewportProps,
} from "./component";

export interface NavigationMenuDemoProps {
  size?: NavigationMenuTriggerProps["size"];
  align?: NavigationMenuViewportProps["align"];
  compact?: boolean;
}

const PRODUCT_LINKS = [
  { href: "#primitives", title: "基础原语", description: "按钮、输入、浮层与表单控件", icon: <Blocks className="size-3.5" /> },
  { href: "#motion", title: "动效组件", description: "文字、滚动与指针交互", icon: <Palette className="size-3.5" /> },
  { href: "#agents", title: "AI 代理", description: "对话、工具调用与检索面板", icon: <Bot className="size-3.5" /> },
  { href: "#templates", title: "整站模板", description: "可直接改写的多页站点", icon: <LayoutTemplate className="size-3.5" /> },
];

const DOC_LINKS = [
  { href: "#install", title: "安装与配置", description: "用 shadcn 命令行添加组件" },
  { href: "#theming", title: "主题与预设", description: "四套预设与语义变量" },
  { href: "#mcp", title: "MCP 接入", description: "在编辑器里检索组件契约" },
];

/** 演示内的链接只切换高亮，不跳转 */
function useDemoActive() {
  const [active, setActive] = React.useState("#primitives");
  const bind = (href: string) => ({
    href,
    active: active === href,
    onClick: (event: React.MouseEvent) => {
      event.preventDefault();
      setActive(href);
    },
  });
  return bind;
}

export function NavigationMenuDemo({ size = "sm", align = "start", compact = false }: NavigationMenuDemoProps) {
  const bind = useDemoActive();

  return (
    <div className="flex w-full justify-center">
      <NavigationMenu>
        <NavigationMenuList>
          <NavigationMenuItem value="product">
            <NavigationMenuTrigger size={size}>组件</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className={compact ? "grid w-full gap-1" : "grid w-full gap-1 sm:w-[440px] sm:grid-cols-2"}>
                {PRODUCT_LINKS.map((link) => (
                  <li key={link.href}>
                    <NavigationMenuLink
                      title={link.title}
                      description={link.description}
                      icon={link.icon}
                      {...bind(link.href)}
                    />
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem value="docs">
            <NavigationMenuTrigger size={size}>文档</NavigationMenuTrigger>
            <NavigationMenuContent>
              <div className="flex w-full flex-col gap-2 sm:w-[360px] sm:flex-row">
                <div className="flex shrink-0 flex-col justify-end gap-1 rounded-[10px] border border-line bg-well p-3 sm:w-32">
                  <BookOpen className="size-4 text-fg-secondary" aria-hidden="true" />
                  <span className="text-xs font-medium text-fg">使用指南</span>
                  <span className="text-[11px] leading-relaxed text-fg-muted">从安装到上线的完整步骤</span>
                </div>
                <ul className="grid flex-1 gap-1">
                  {DOC_LINKS.map((link) => (
                    <li key={link.href}>
                      <NavigationMenuLink
                        title={link.title}
                        description={link.description}
                        {...bind(link.href)}
                      />
                    </li>
                  ))}
                </ul>
              </div>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink variant="plain" {...bind("#pricing")}>
              定价
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
        <NavigationMenuViewport align={align} />
      </NavigationMenu>
    </div>
  );
}
