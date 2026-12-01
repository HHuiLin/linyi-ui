import * as React from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/registry/ui/dialog/component";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/registry/ui/alert-dialog/component";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/registry/ui/sheet/component";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/registry/ui/popover/component";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/ui/dropdown-menu/component";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/registry/ui/context-menu/component";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/registry/ui/select/component";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxInputGroup,
  ComboboxItem,
  ComboboxList,
} from "@/registry/ui/combobox/component";
import { Toaster, createToastController } from "@/registry/ui/toast/component";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@/registry/ui/drawer/component";

describe("Dialog 对话框", () => {
  it("触发器打开、Esc 关闭并归还焦点", async () => {
    const user = userEvent.setup();
    render(
      <Dialog>
        <DialogTrigger>打开设置</DialogTrigger>
        <DialogContent>
          <DialogTitle>偏好设置</DialogTitle>
          <DialogDescription>调整界面密度</DialogDescription>
        </DialogContent>
      </Dialog>
    );
    const trigger = screen.getByRole("button", { name: "打开设置" });
    await user.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "偏好设置" });
    expect(dialog).toHaveAccessibleDescription("调整界面密度");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("受控模式通过 onOpenChange 回调", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Dialog open={false} onOpenChange={onOpenChange}>
        <DialogTrigger>打开</DialogTrigger>
        <DialogContent>
          <DialogTitle>标题</DialogTitle>
        </DialogContent>
      </Dialog>
    );
    await user.click(screen.getByRole("button", { name: "打开" }));
    expect(onOpenChange).toHaveBeenCalledWith(true, expect.anything());
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("AlertDialog 确认对话框", () => {
  it("焦点默认落在取消按钮，确认触发回调", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(
      <AlertDialog>
        <AlertDialogTrigger>删除项目</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>确认删除？</AlertDialogTitle>
          <AlertDialogCancel>取消</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>删除</AlertDialogAction>
        </AlertDialogContent>
      </AlertDialog>
    );
    await user.click(screen.getByRole("button", { name: "删除项目" }));
    const dialog = await screen.findByRole("alertdialog", { name: "确认删除？" });
    expect(dialog).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("button", { name: "取消" })).toHaveFocus());
    await user.click(screen.getByRole("button", { name: "删除" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});

describe("Sheet 抽屉", () => {
  it("打开后为模态对话框并可用 Esc 关闭", async () => {
    const user = userEvent.setup();
    render(
      <Sheet>
        <SheetTrigger>筛选</SheetTrigger>
        <SheetContent side="right">
          <SheetTitle>筛选条件</SheetTitle>
        </SheetContent>
      </Sheet>
    );
    await user.click(screen.getByRole("button", { name: "筛选" }));
    expect(await screen.findByRole("dialog", { name: "筛选条件" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});

describe("Popover 气泡浮层", () => {
  it("点击切换并在 Esc 时收起", async () => {
    const user = userEvent.setup();
    render(
      <Popover>
        <PopoverTrigger>详情</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>版本信息</PopoverTitle>
        </PopoverContent>
      </Popover>
    );
    const trigger = screen.getByRole("button", { name: "详情" });
    await user.click(trigger);
    const popup = (await screen.findByText("版本信息")).closest(".ui-overlay-grow");
    expect(popup).not.toBeNull();
    expect(popup).toHaveAttribute("data-side", "bottom");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByText("版本信息")).not.toBeInTheDocument());
  });
});

describe("DropdownMenu 下拉菜单", () => {
  it("键盘打开并用方向键选择菜单项", async () => {
    const user = userEvent.setup();
    const onRename = vi.fn();
    const onDelete = vi.fn();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>更多操作</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem onClick={onRename}>重命名</DropdownMenuItem>
          <DropdownMenuItem destructive onClick={onDelete}>
            删除
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
    const trigger = screen.getByRole("button", { name: "更多操作" });
    trigger.focus();
    await user.keyboard("{Enter}");
    const menu = await screen.findByRole("menu");
    expect(menu).toHaveClass("ui-overlay-grow");
    expect(menu).toHaveAttribute("data-side", "bottom");
    await user.click(screen.getByRole("menuitem", { name: "删除" }));
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onRename).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
  });

  it("菜单面板记着弹出方向，方便从按钮那边长出", async () => {
    const user = userEvent.setup();
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>向上打开</DropdownMenuTrigger>
        <DropdownMenuContent side="top">
          <DropdownMenuItem>置顶</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
    await user.click(screen.getByRole("button", { name: "向上打开" }));
    const menu = await screen.findByRole("menu");
    expect(menu).toHaveClass("ui-overlay-grow");
    expect(menu).toHaveAttribute("data-side", "top");
  });
});

describe("ContextMenu 右键菜单", () => {
  it("右键打开菜单", async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn();
    render(
      <ContextMenu>
        <ContextMenuTrigger>
          <div>文件区域</div>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem onClick={onCopy}>复制路径</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    );
    await user.pointer({ keys: "[MouseRight]", target: screen.getByText("文件区域") });
    await user.click(await screen.findByRole("menuitem", { name: "复制路径" }));
    expect(onCopy).toHaveBeenCalledTimes(1);
  });
});

describe("Select 选择器", () => {
  it("打开列表并选择选项", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Select defaultValue="light" onValueChange={onValueChange}>
        <SelectTrigger aria-label="主题">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="light">浅色</SelectItem>
          <SelectItem value="dark">深色</SelectItem>
        </SelectContent>
      </Select>
    );
    await user.click(screen.getByRole("combobox", { name: "主题" }));
    const popup = (await screen.findByRole("option", { name: "深色" })).closest(".ui-select-grow");
    expect(popup).not.toBeNull();
    await user.click(await screen.findByRole("option", { name: "深色" }));
    expect(onValueChange).toHaveBeenCalledWith("dark", expect.anything());
  });
});

describe("Combobox 搜索选择", () => {
  const frameworks = ["React", "Vue", "Svelte", "Solid"];

  it("输入关键字筛选并选择", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Combobox items={frameworks} onValueChange={onValueChange}>
        <ComboboxInputGroup>
          <ComboboxInput aria-label="框架" placeholder="搜索框架" />
        </ComboboxInputGroup>
        <ComboboxContent>
          <ComboboxEmpty>无匹配结果</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    );
    const input = screen.getByRole("combobox", { name: "框架" });
    await user.type(input, "sv");
    const options = await screen.findAllByRole("option");
    expect(options.map((o) => o.textContent)).toEqual(["Svelte"]);
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("Svelte", expect.anything());
  });
});

describe("Toast 全局通知", () => {
  it("命令式调用后在视口中播报并可关闭", async () => {
    const toast = createToastController();
    render(<Toaster toastManager={toast.manager} timeout={0} />);
    act(() => {
      toast.success("已保存设置");
    });
    expect(await screen.findByText("已保存设置")).toBeInTheDocument();
    act(() => {
      toast.dismiss();
    });
    await waitFor(() => expect(screen.queryByText("已保存设置")).not.toBeInTheDocument());
  });
});

// 防止未使用导入在不同版本下报错
void React;

describe("Drawer 手势底部抽屉", () => {
  it("触发器打开、把手方向键切换档位、Esc 关闭", async () => {
    const user = userEvent.setup();
    const onSnapPointChange = vi.fn();
    render(
      <Drawer snapPoints={[0.4, 0.9]} onSnapPointChange={onSnapPointChange}>
        <DrawerTrigger>打开筛选</DrawerTrigger>
        <DrawerContent>
          <DrawerTitle>任务筛选</DrawerTitle>
          <DrawerBody>正文</DrawerBody>
        </DrawerContent>
      </Drawer>
    );
    const trigger = screen.getByRole("button", { name: "打开筛选" });
    await user.click(trigger);
    await screen.findByRole("dialog", { name: "任务筛选" });
    const handle = screen.getByRole("button", { name: /调整抽屉高度，当前 40%/ });
    handle.focus();
    await user.keyboard("{ArrowUp}");
    expect(onSnapPointChange).toHaveBeenLastCalledWith(0.9);
    expect(screen.getByRole("button", { name: /当前 90%/ })).toBeInTheDocument();
    await user.keyboard("{ArrowDown}");
    expect(onSnapPointChange).toHaveBeenLastCalledWith(0.4);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("受控：只回调、不自行打开；受控档位不自行改变", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Drawer open={false} onOpenChange={onOpenChange}>
        <DrawerTrigger>打开</DrawerTrigger>
        <DrawerContent>
          <DrawerTitle>标题</DrawerTitle>
        </DrawerContent>
      </Drawer>
    );
    await user.click(screen.getByRole("button", { name: "打开" }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    const onSnapPointChange = vi.fn();
    rerender(
      <Drawer open snapPoints={[0.5, 0.9]} snapPoint={0.5} onSnapPointChange={onSnapPointChange}>
        <DrawerContent>
          <DrawerTitle>标题</DrawerTitle>
        </DrawerContent>
      </Drawer>
    );
    const handle = await screen.findByRole("button", { name: /当前 50%/ });
    await user.click(handle);
    expect(onSnapPointChange).toHaveBeenCalledWith(0.9);
    expect(screen.getByRole("button", { name: /当前 50%/ })).toBeInTheDocument();
  });
});
