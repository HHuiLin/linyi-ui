import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MotionConfig } from "motion/react";
import { describe, expect, it, vi } from "vitest";
import { ImageViewer, type ImageViewerItem } from "@/registry/motion/image-viewer/component";
import { QrCode } from "@/registry/motion/qr-code/component";
import { PreviewRail, type PreviewRailItem } from "@/registry/motion/preview-rail/component";

const IMAGES: ImageViewerItem[] = [
  { src: "data:image/gif;base64,R0lGODlhAQABAAAAACw=", alt: "甲图", caption: "说明甲" },
  { src: "data:image/gif;base64,R0lGODlhAQABAAAAACw=", alt: "乙图", caption: "说明乙" },
  { src: "data:image/gif;base64,R0lGODlhAQABAAAAACw=", alt: "丙图", caption: "说明丙" },
];

describe("ImageViewer 图片灯箱", () => {
  it("点开缩略图后可用方向键翻页，播报当前序号，到最后一张不再前进", async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    render(<ImageViewer items={IMAGES} onIndexChange={onIndexChange} />);
    await user.click(screen.getByRole("button", { name: "查看第 2 张，共 3 张：乙图" }));
    const dialog = await screen.findByRole("dialog", { name: "图片查看" });
    expect(dialog).toHaveTextContent("第 2 张，共 3 张。乙图");

    await user.keyboard("{ArrowRight}");
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
    expect(dialog).toHaveTextContent("第 3 张，共 3 张。丙图");
    expect(screen.getByRole("button", { name: "下一张" })).toBeDisabled();

    onIndexChange.mockClear();
    await user.keyboard("{ArrowRight}");
    expect(onIndexChange).not.toHaveBeenCalled();
  });

  it("首尾相接时从最后一张回到第一张；受控时只回调", async () => {
    const user = userEvent.setup();
    const onIndexChange = vi.fn();
    render(<ImageViewer items={IMAGES} index={2} onIndexChange={onIndexChange} loop defaultOpen />);
    const dialog = await screen.findByRole("dialog");
    await user.click(screen.getByRole("button", { name: "下一张" }));
    expect(onIndexChange).toHaveBeenCalledWith(0);
    expect(dialog).toHaveTextContent("第 3 张，共 3 张。丙图");
  });

  it("放大开关用 aria-pressed 表示状态，名称不变", async () => {
    const user = userEvent.setup();
    render(<ImageViewer items={IMAGES} defaultOpen />);
    const zoom = await screen.findByRole("button", { name: "放大" });
    expect(zoom).toHaveAttribute("aria-pressed", "false");
    await user.click(zoom);
    expect(screen.getByRole("button", { name: "放大" })).toHaveAttribute("aria-pressed", "true");
    await user.keyboard("z");
    expect(screen.getByRole("button", { name: "放大" })).toHaveAttribute("aria-pressed", "false");
  });

  it("Escape 关闭，焦点回到当前这张的缩略图", async () => {
    const user = userEvent.setup();
    render(
      <MotionConfig reducedMotion="always">
        <ImageViewer items={IMAGES} />
      </MotionConfig>
    );
    await user.click(screen.getByRole("button", { name: /查看第 1 张/ }));
    const dialog = await screen.findByRole("dialog");
    // 焦点进了灯箱再按键，负载高时 Base UI 移焦点会晚一帧
    await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
    await user.keyboard("{ArrowRight}");
    await waitFor(() => expect(dialog).toHaveTextContent("第 2 张，共 3 张"));
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(screen.getByRole("button", { name: /查看第 2 张/ })).toHaveFocus());
  });

  it("大图加载失败时显示说明并禁用放大", async () => {
    render(<ImageViewer items={IMAGES} defaultOpen />);
    const dialog = await screen.findByRole("dialog");
    fireEvent.error(dialog.querySelector("img")!);
    expect(await screen.findByText("图片没有加载出来")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "放大" })).toBeDisabled();
  });
});

describe("QrCode 动态二维码", () => {
  it("默认读屏名称不念编码内容，并画出模块", async () => {
    render(<QrCode value="https://linyiui.cn/扫码配对?code=123456" />);
    const img = await screen.findByRole("img", { name: "二维码" });
    expect(img.getAttribute("aria-label")).not.toContain("123456");
    expect(img.querySelectorAll("rect").length).toBeGreaterThan(50);
  });

  it("内容为空或过长时给出说明", () => {
    const { rerender } = render(<QrCode value="" />);
    expect(screen.getByRole("status")).toHaveTextContent("没有可编码的内容");
    rerender(<QrCode value={"长".repeat(4000)} level="H" />);
    expect(screen.getByRole("status")).toHaveTextContent("内容太长，无法生成二维码");
  });

  it("收起时对读屏隐藏，显示后可读", async () => {
    const { container, rerender } = render(<QrCode value="linyi" shown={false} />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    rerender(<QrCode value="linyi" shown />);
    await waitFor(() => expect(container.querySelector("svg")).not.toHaveAttribute("aria-hidden"));
  });
});

const RAIL: PreviewRailItem[] = [
  { id: "a", label: "文案", description: "按钮和说明怎么写" },
  { id: "b", label: "视觉", description: "颜色与材质" },
  { id: "c", label: "动效" },
];

describe("PreviewRail 刻度预览导航", () => {
  it("只有一道刻度可 Tab 聚焦，方向键移动，说明关联到刻度", async () => {
    const user = userEvent.setup();
    render(<PreviewRail aria-label="章节" items={RAIL} defaultValue="a" />);
    expect(screen.getByRole("navigation", { name: "章节" })).toBeInTheDocument();
    const first = screen.getByRole("button", { name: "文案" });
    expect(first).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("button", { name: "视觉" })).toHaveAttribute("tabindex", "-1");
    expect(first).toHaveAccessibleDescription("按钮和说明怎么写");

    first.focus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("button", { name: "视觉" })).toHaveFocus();
    await user.keyboard("{End}");
    expect(screen.getByRole("button", { name: "动效" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("button", { name: "文案" })).toHaveFocus();
  });

  it("点选回调；受控时 aria-current 跟着 value 走", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<PreviewRail items={RAIL} value="a" onValueChange={onValueChange} />);
    await user.click(screen.getByRole("button", { name: "动效" }));
    expect(onValueChange).toHaveBeenCalledWith("c");
    expect(screen.getByRole("button", { name: "文案" })).toHaveAttribute("aria-current", "location");
    expect(screen.getByRole("button", { name: "动效" })).not.toHaveAttribute("aria-current");
  });

  it("有地址的项渲染为链接", () => {
    render(<PreviewRail items={[{ id: "x", label: "首页", href: "#top" }]} currentType="page" defaultValue="x" />);
    expect(screen.getByRole("link", { name: "首页" })).toHaveAttribute("aria-current", "page");
  });
});
