import * as React from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TextShimmer } from "@/registry/motion/text-shimmer/component";
import { TextScramble, type TextScrambleHandle } from "@/registry/motion/text-scramble/component";
import { WordRotate } from "@/registry/motion/word-rotate/component";
import { ScrollTextReveal } from "@/registry/motion/scroll-text-reveal/component";
import { Marquee } from "@/registry/motion/marquee/component";
import { ScrollProgress } from "@/registry/motion/scroll-progress/component";
import { StickyScrollReveal } from "@/registry/motion/sticky-scroll-reveal/component";
import {
  MorphingDialog,
  MorphingDialogClose,
  MorphingDialogContent,
  MorphingDialogDescription,
  MorphingDialogTitle,
  MorphingDialogTrigger,
} from "@/registry/motion/morphing-dialog/component";

describe("TextShimmer 扫光文字", () => {
  it("按 as 渲染标签并写入时长变量", () => {
    render(
      <TextShimmer as="h2" duration={3}>
        正在生成
      </TextShimmer>
    );
    const heading = screen.getByRole("heading", { name: "正在生成" });
    expect(heading).toHaveClass("linyi-text-shimmer");
    expect(heading.style.getPropertyValue("--shimmer-duration")).toBe("3s");
  });
});

describe("TextScramble 字符解码", () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] }));
  afterEach(() => vi.useRealTimers());

  it("手动触发后逐帧改写文本，结束时恢复原文并回调", () => {
    const ref = React.createRef<TextScrambleHandle>();
    const onDone = vi.fn();
    let renders = 0;
    function Probe() {
      renders += 1;
      return (
        <TextScramble ref={ref} trigger="manual" duration={300} onScrambleComplete={onDone}>
          ABC123
        </TextScramble>
      );
    }
    const { container } = render(<Probe />);
    const visible = container.querySelector(".absolute") as HTMLElement;
    const before = renders;
    act(() => ref.current!.scramble());
    act(() => vi.advanceTimersByTime(100));
    expect(visible.textContent).toHaveLength(6);
    act(() => vi.advanceTimersByTime(400));
    expect(visible.textContent).toBe("ABC123");
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(renders).toBe(before);
    expect(screen.getByText("ABC123", { selector: ".sr-only" })).toBeInTheDocument();
  });
});

describe("WordRotate 词组轮换", () => {
  // 只模拟定时器：若连 requestAnimationFrame 一起替换，motion 的帧循环会停在假帧上，影响后续用例
  const timersOnly = { toFake: ["setInterval", "clearInterval", "setTimeout", "clearTimeout"] as const };

  it("按间隔轮换，受控时只回调；读屏读全部词", async () => {
    vi.useFakeTimers({ toFake: [...timersOnly.toFake] });
    const onIndexChange = vi.fn();
    render(<WordRotate words={["表格", "抽屉", "面板"]} interval={1000} onIndexChange={onIndexChange} />);
    expect(screen.getByText("表格、抽屉、面板")).toHaveClass("sr-only");
    act(() => vi.advanceTimersByTime(1000));
    expect(onIndexChange).toHaveBeenLastCalledWith(1);
    act(() => vi.advanceTimersByTime(1000));
    expect(onIndexChange).toHaveBeenLastCalledWith(2);
    vi.useRealTimers();

    const controlled = vi.fn();
    vi.useFakeTimers({ toFake: [...timersOnly.toFake] });
    render(<WordRotate words={["甲", "乙"]} index={0} interval={500} onIndexChange={controlled} paused />);
    act(() => vi.advanceTimersByTime(2000));
    expect(controlled).not.toHaveBeenCalled();
    vi.useRealTimers();
  });
});

describe("ScrollTextReveal 滚动逐词显色", () => {
  it("中文按字拆分，读屏保留完整原文", () => {
    const { container } = render(<ScrollTextReveal>组件 hello world</ScrollTextReveal>);
    expect(screen.getByText("组件 hello world", { selector: ".sr-only" })).toBeInTheDocument();
    const tokens = [...container.querySelectorAll('[aria-hidden="true"]')].map((n) => n.textContent);
    expect(tokens).toEqual(["组", "件", " ", "hello", " ", "world"]);
  });
});

describe("Marquee 无缝跑马灯", () => {
  it("内容复制多组，复制组对读屏隐藏，方向与间距写入变量", () => {
    const { container } = render(
      <Marquee repeat={3} reverse gap="2rem" aria-label="合作伙伴">
        <span>青檀出版</span>
      </Marquee>
    );
    expect(container.querySelectorAll(".linyi-marquee-track")).toHaveLength(3);
    expect(container.querySelectorAll('.linyi-marquee-track[aria-hidden="true"]')).toHaveLength(2);
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.getPropertyValue("--marquee-direction")).toBe("reverse");
    expect(root.style.getPropertyValue("--marquee-gap")).toBe("2rem");
  });
});

describe("ScrollProgress 阅读进度条", () => {
  it("对读屏隐藏，按位置变体输出类名", () => {
    const { container } = render(<ScrollProgress position="sticky" tone="ink" />);
    const bar = container.firstElementChild as HTMLElement;
    expect(bar).toHaveAttribute("aria-hidden", "true");
    expect(bar).toHaveClass("sticky", "bg-fg", "origin-left");
  });
});

describe("StickyScrollReveal 吸顶滚动联动", () => {
  it("渲染全部分段，并标出当前分段", () => {
    render(
      <StickyScrollReveal
        items={[
          { id: "a", title: "安装", description: "命令行", visual: <div>终端画面</div> },
          { id: "b", title: "主题", description: "预设", visual: <div>预设画面</div> },
        ]}
      />
    );
    expect(screen.getByRole("heading", { name: "安装" }).closest("section")).toHaveAttribute("aria-current", "step");
    expect(screen.getByRole("heading", { name: "主题" }).closest("section")).not.toHaveAttribute("aria-current");
  });
});

describe("MorphingDialog 共享变形弹层", () => {
  it("点击卡片打开对话框，Esc 关闭并把焦点还给卡片", async () => {
    const user = userEvent.setup();
    render(
      <MorphingDialog>
        <MorphingDialogTrigger>汝窑天青釉洗</MorphingDialogTrigger>
        <MorphingDialogContent>
          <MorphingDialogTitle>汝窑天青釉洗</MorphingDialogTitle>
          <MorphingDialogDescription>釉面匀净</MorphingDialogDescription>
          <MorphingDialogClose />
        </MorphingDialogContent>
      </MorphingDialog>
    );
    const trigger = screen.getByRole("button", { name: "汝窑天青釉洗" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "汝窑天青釉洗" });
    expect(dialog).toHaveAccessibleDescription("釉面匀净");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    await waitFor(() => expect(screen.getByRole("button", { name: "关闭" })).toHaveFocus());
    await user.keyboard("{Escape}");
    // jsdom 无法测量布局，共享 layoutId 的退出过渡不会结束；卸载在浏览器中验证，这里检查状态与焦点
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(document.body.style.overflow).toBe("");
  });

  it("受控：只回调", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <MorphingDialog open={false} onOpenChange={onOpenChange}>
        <MorphingDialogTrigger>打开</MorphingDialogTrigger>
        <MorphingDialogContent>
          <MorphingDialogTitle>详情</MorphingDialogTitle>
        </MorphingDialogContent>
      </MorphingDialog>
    );
    await user.click(screen.getByRole("button", { name: "打开" }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
