import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs/component";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/ui/accordion/component";
import { Calendar, formatDateISO } from "@/registry/ui/calendar/component";
import { DatePicker } from "@/registry/ui/date-picker/component";
import {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
} from "@/registry/ui/progress/component";
import { Avatar, AvatarFallback, AvatarStatus } from "@/registry/ui/avatar/component";
import { Badge } from "@/registry/ui/badge/component";
import { Card, CardContent, CardTitle } from "@/registry/ui/card/component";
import { Separator } from "@/registry/ui/separator/component";
import { Skeleton } from "@/registry/ui/skeleton/component";
import { EmptyState, EmptyStateTitle } from "@/registry/ui/empty-state/component";
import { ScrollArea } from "@/registry/ui/scroll-area/component";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/registry/ui/tooltip/component";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/registry/ui/hover-card/component";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from "@/registry/ui/navigation-menu/component";
import { TreeView, type TreeNode } from "@/registry/ui/tree-view/component";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/registry/ui/resizable-panels/component";

describe("Tabs 标签页", () => {
  function renderTabs(onValueChange?: (v: unknown) => void) {
    return render(
      <Tabs defaultValue="overview" onValueChange={onValueChange}>
        <TabsList aria-label="项目视图">
          <TabsTrigger value="overview">概览</TabsTrigger>
          <TabsTrigger value="activity">动态</TabsTrigger>
          <TabsTrigger value="settings">设置</TabsTrigger>
        </TabsList>
        <TabsContent value="overview">概览内容</TabsContent>
        <TabsContent value="activity">动态内容</TabsContent>
        <TabsContent value="settings">设置内容</TabsContent>
      </Tabs>
    );
  }

  it("点击切换面板并关联 aria-selected", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderTabs(onValueChange);
    expect(screen.getByRole("tabpanel", { name: "概览" })).toHaveTextContent("概览内容");
    await user.click(screen.getByRole("tab", { name: "动态" }));
    expect(screen.getByRole("tab", { name: "动态" })).toHaveAttribute("aria-selected", "true");
    expect(document.querySelectorAll("[data-slot='tab-indicator']")).toHaveLength(1);
    expect(screen.getByRole("tab", { name: "动态" }).querySelector("[data-slot='tab-indicator']")).toBeInTheDocument();
    expect(screen.getByRole("tabpanel", { name: "动态" })).toHaveTextContent("动态内容");
    expect(onValueChange).toHaveBeenCalledWith("activity", expect.anything());
  });

  it("方向键移动焦点并激活", async () => {
    const user = userEvent.setup();
    renderTabs();
    await user.click(screen.getByRole("tab", { name: "概览" }));
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "动态" })).toHaveFocus();
    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "设置" })).toHaveFocus();
  });
});

describe("Accordion 折叠面板", () => {
  it("单开模式切换展开状态", async () => {
    const user = userEvent.setup();
    render(
      <Accordion>
        <AccordionItem value="a">
          <AccordionTrigger>如何安装？</AccordionTrigger>
          <AccordionContent>执行 CLI 命令</AccordionContent>
        </AccordionItem>
        <AccordionItem value="b">
          <AccordionTrigger>是否收费？</AccordionTrigger>
          <AccordionContent>基础组件免费</AccordionContent>
        </AccordionItem>
      </Accordion>
    );
    const first = screen.getByRole("button", { name: "如何安装？" });
    const second = screen.getByRole("button", { name: "是否收费？" });
    expect(first).toHaveAttribute("aria-expanded", "false");
    await user.click(first);
    expect(first).toHaveAttribute("aria-expanded", "true");
    await user.click(second);
    expect(second).toHaveAttribute("aria-expanded", "true");
    expect(first).toHaveAttribute("aria-expanded", "false");
  });

  it("多开模式允许同时展开", async () => {
    const user = userEvent.setup();
    render(
      <Accordion multiple>
        <AccordionItem value="a">
          <AccordionTrigger>甲</AccordionTrigger>
          <AccordionContent>甲内容</AccordionContent>
        </AccordionItem>
        <AccordionItem value="b">
          <AccordionTrigger>乙</AccordionTrigger>
          <AccordionContent>乙内容</AccordionContent>
        </AccordionItem>
      </Accordion>
    );
    await user.click(screen.getByRole("button", { name: "甲" }));
    await user.click(screen.getByRole("button", { name: "乙" }));
    expect(screen.getByRole("button", { name: "甲" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "乙" })).toHaveAttribute("aria-expanded", "true");
  });
});

describe("Calendar 日历", () => {
  it("点击选择日期并回调", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Calendar defaultMonth={new Date(2026, 10, 1)} onValueChange={onValueChange} />);
    const grid = screen.getByRole("grid");
    expect(grid).toBeInTheDocument();
    const day = screen.getAllByRole("gridcell").find((c) => c.textContent?.trim() === "18" && !c.hasAttribute("aria-disabled"));
    const button = day?.querySelector("button") ?? day!;
    await user.click(button);
    expect(onValueChange).toHaveBeenCalled();
    expect(formatDateISO(onValueChange.mock.calls[0][0] as Date)).toBe("2026-11-18");
  });

  it("方向键在日期网格中移动焦点", async () => {
    const user = userEvent.setup();
    render(<Calendar defaultValue={new Date(2026, 10, 18)} />);
    const selectedCell = screen.getAllByRole("gridcell").find((c) => c.getAttribute("aria-selected") === "true")!;
    selectedCell.querySelector("button")!.focus();
    // 焦点在下一帧移动，需等待
    await user.keyboard("{ArrowRight}");
    await waitFor(() => expect(document.activeElement?.textContent?.trim()).toBe("19"));
    await user.keyboard("{ArrowDown}");
    await waitFor(() => expect(document.activeElement?.textContent?.trim()).toBe("26"));
  });

  it("超出 minDate 的日期不可选", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Calendar
        defaultMonth={new Date(2026, 10, 1)}
        minDate={new Date(2026, 10, 10)}
        onValueChange={onValueChange}
      />
    );
    const early = screen.getAllByRole("button").find((b) => b.textContent?.trim() === "5" && b.closest("[role=gridcell]"));
    if (early) await user.click(early);
    expect(onValueChange).not.toHaveBeenCalled();
  });
});

describe("DatePicker 日期选择", () => {
  it("打开浮层并选择日期后更新触发器文本", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<DatePicker placeholder="选择日期" onValueChange={onValueChange} showPresets={false} />);
    await user.click(screen.getByRole("button", { name: /选择日期/ }));
    const cells = await screen.findAllByRole("gridcell");
    const target = cells.find((c) => c.textContent?.trim() === "15");
    await user.click(target?.querySelector("button") ?? target!);
    expect(onValueChange).toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole("grid")).not.toBeInTheDocument());
  });
});

describe("展示类原语", () => {
  it("Progress 输出进度语义", () => {
    render(
      <Progress value={64}>
        <ProgressLabel>上传进度</ProgressLabel>
        <ProgressTrack>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
    );
    const bar = screen.getByRole("progressbar", { name: "上传进度" });
    expect(bar).toHaveAttribute("aria-valuenow", "64");
  });

  it("Avatar 无图片时显示回退缩写与状态点", () => {
    render(
      <Avatar>
        <AvatarFallback>林</AvatarFallback>
        <AvatarStatus status="busy" />
      </Avatar>
    );
    expect(screen.getByText("林")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "状态：busy" })).toBeInTheDocument();
  });

  it("Badge、Card、Separator、Skeleton 与 EmptyState 渲染语义结构", () => {
    render(
      <div>
        <Badge variant="success">已发布</Badge>
        <Card>
          <CardTitle>本月用量</CardTitle>
          <CardContent>1,024 次</CardContent>
        </Card>
        <Separator label="或" />
        <Skeleton data-testid="sk" />
        <EmptyState>
          <EmptyStateTitle>暂无数据</EmptyStateTitle>
        </EmptyState>
      </div>
    );
    expect(screen.getByText("已发布")).toBeInTheDocument();
    expect(screen.getByText("本月用量")).toBeInTheDocument();
    expect(screen.getByRole("separator")).toBeInTheDocument();
    expect(screen.getByTestId("sk")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("暂无数据")).toBeInTheDocument();
  });

  it("ScrollArea 渲染可滚动视口", () => {
    render(
      <ScrollArea className="h-20">
        <div>长列表内容</div>
      </ScrollArea>
    );
    expect(screen.getByText("长列表内容")).toBeInTheDocument();
  });

  it("Tooltip 键盘聚焦时显示提示", async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider delay={0}>
        <Tooltip>
          <TooltipTrigger aria-label="复制">⧉</TooltipTrigger>
          <TooltipContent>复制到剪贴板</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
    await user.tab();
    expect(screen.getByRole("button", { name: "复制" })).toHaveFocus();
    const tip = (await screen.findByText("复制到剪贴板")).closest(".ui-overlay-grow");
    expect(tip).not.toBeNull();
    expect(tip).toHaveAttribute("data-side", "top");
  });

  it("HoverCard 聚焦触发器后展开", async () => {
    const user = userEvent.setup();
    render(
      <HoverCard delay={0}>
        <HoverCardTrigger href="#">@linyi</HoverCardTrigger>
        <HoverCardContent>东方雅集设计系统</HoverCardContent>
      </HoverCard>
    );
    await user.tab();
    expect(await screen.findByText("东方雅集设计系统")).toBeInTheDocument();
  });
});

describe("NavigationMenu 多列导航菜单", () => {
  it("点击展开内容、Esc 收起", async () => {
    const user = userEvent.setup();
    render(
      <NavigationMenu aria-label="主导航">
        <NavigationMenuList>
          <NavigationMenuItem value="product">
            <NavigationMenuTrigger>组件</NavigationMenuTrigger>
            <NavigationMenuContent>
              <NavigationMenuLink href="#a" title="基础原语" description="按钮与输入" />
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink variant="plain" href="#pricing">
              定价
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
        <NavigationMenuViewport />
      </NavigationMenu>
    );
    expect(screen.getByRole("navigation", { name: "主导航" })).toBeInTheDocument();
    const trigger = screen.getByRole("button", { name: "组件" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "true"));
    expect(await screen.findByRole("link", { name: /基础原语/ })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
  });

  it("受控 value 通过 onValueChange 回调", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <NavigationMenu value={null} onValueChange={onValueChange}>
        <NavigationMenuList>
          <NavigationMenuItem value="docs">
            <NavigationMenuTrigger>文档</NavigationMenuTrigger>
            <NavigationMenuContent>内容</NavigationMenuContent>
          </NavigationMenuItem>
        </NavigationMenuList>
        <NavigationMenuViewport />
      </NavigationMenu>
    );
    await user.click(screen.getByRole("button", { name: "文档" }));
    await waitFor(() => expect(onValueChange).toHaveBeenCalledWith("docs", expect.anything()));
  });
});

describe("TreeView 层级目录树", () => {
  const nodes: TreeNode[] = [
    {
      id: "src",
      label: "src",
      children: [
        { id: "app", label: "app.tsx" },
        { id: "lib", label: "lib.ts", disabled: true },
      ],
    },
    { id: "readme", label: "README.md" },
  ];

  it("键盘展开、进入子级、回到父级与回车激活", async () => {
    const user = userEvent.setup();
    const onActivate = vi.fn();
    render(<TreeView aria-label="文件" nodes={nodes} onActivate={onActivate} />);
    const tree = screen.getByRole("tree", { name: "文件" });
    const src = screen.getByRole("treeitem", { name: "src" });
    expect(src).toHaveAttribute("aria-expanded", "false");
    expect(src).toHaveAttribute("tabindex", "0");
    expect(tree.querySelectorAll('[tabindex="0"]')).toHaveLength(1);

    src.focus();
    await user.keyboard("{ArrowRight}");
    expect(src).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{ArrowRight}");
    const app = screen.getByRole("treeitem", { name: "app.tsx" });
    expect(app).toHaveFocus();
    expect(app).toHaveAttribute("aria-level", "2");
    await user.keyboard("{Enter}");
    expect(onActivate).toHaveBeenCalledWith(expect.objectContaining({ id: "app" }));
    expect(app).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{ArrowLeft}");
    expect(src).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(src).toHaveAttribute("aria-expanded", "false");
    await user.keyboard("{End}");
    expect(screen.getByRole("treeitem", { name: "README.md" })).toHaveFocus();
    await user.keyboard("s");
    expect(src).toHaveFocus();
  });

  it("受控选中：只回调；禁用节点不可选", async () => {
    const user = userEvent.setup();
    const onSelectedChange = vi.fn();
    render(
      <TreeView
        aria-label="文件"
        nodes={nodes}
        defaultExpandedIds={["src"]}
        selectedIds={[]}
        onSelectedChange={onSelectedChange}
        selectionMode="multiple"
      />
    );
    expect(screen.getByRole("tree")).toHaveAttribute("aria-multiselectable", "true");
    await user.click(screen.getByText("README.md"));
    expect(onSelectedChange).toHaveBeenCalledWith(["readme"]);
    expect(screen.getByRole("treeitem", { name: "README.md" })).toHaveAttribute("aria-selected", "false");
    await user.click(screen.getByText("lib.ts"));
    expect(onSelectedChange).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("treeitem", { name: "lib.ts" })).toHaveAttribute("aria-disabled", "true");
  });
});

describe("ResizablePanels 可调分栏容器", () => {
  function renderGroup(onLayout = vi.fn(), layout?: number[]) {
    render(
      <ResizablePanelGroup defaultLayout={[50, 50]} layout={layout} onLayout={onLayout}>
        <ResizablePanel minSize={20} maxSize={70}>左</ResizablePanel>
        <ResizableHandle aria-label="调整左栏" />
        <ResizablePanel minSize={20}>右</ResizablePanel>
      </ResizablePanelGroup>
    );
    return { onLayout, handle: screen.getByRole("separator", { name: "调整左栏" }) };
  }

  it("方向键步进、Home/End 到边界、回车复位", async () => {
    const user = userEvent.setup();
    const { onLayout, handle } = renderGroup();
    expect(handle).toHaveAttribute("aria-valuenow", "50");
    expect(handle).toHaveAttribute("aria-orientation", "vertical");
    handle.focus();
    await user.keyboard("{ArrowRight}");
    expect(onLayout).toHaveBeenLastCalledWith([55, 45]);
    expect(handle).toHaveAttribute("aria-valuenow", "55");
    await user.keyboard("{End}");
    expect(onLayout).toHaveBeenLastCalledWith([70, 30]);
    await user.keyboard("{Home}");
    expect(onLayout).toHaveBeenLastCalledWith([20, 80]);
    expect(handle).toHaveAttribute("aria-valuemin", "20");
    expect(handle).toHaveAttribute("aria-valuemax", "70");
    await user.keyboard("{Enter}");
    expect(onLayout).toHaveBeenLastCalledWith([50, 50]);
  });

  it("受控：只回调、不自行改变占比", async () => {
    const user = userEvent.setup();
    const { onLayout, handle } = renderGroup(vi.fn(), [40, 60]);
    handle.focus();
    await user.keyboard("{ArrowLeft}");
    expect(onLayout).toHaveBeenCalledWith([35, 65]);
    expect(handle).toHaveAttribute("aria-valuenow", "40");
  });
});
