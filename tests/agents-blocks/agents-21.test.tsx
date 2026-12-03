import * as React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentWaitStates } from "@/registry/agents/agent-wait-states/component";
import { AssistantSidebar, type AssistantContextItem } from "@/registry/agents/assistant-sidebar/component";
import { ImageGeneration } from "@/registry/agents/image-generation/component";
import { playSound } from "@/lib/sound";

vi.mock("@/lib/sound", () => ({ playSound: vi.fn() }));

afterEach(() => {
  vi.mocked(playSound).mockClear();
  vi.useRealTimers();
});

describe("AgentWaitStates 代理等待态", () => {
  it("切换状态时播报一次，带补充说明和计数", async () => {
    const { rerender } = render(<AgentWaitStates phase="thinking" />);
    const status = screen.getByRole("status");
    await waitFor(() => expect(status).toHaveTextContent("正在思考"));

    rerender(<AgentWaitStates phase="searching" count={3} />);
    await waitFor(() => expect(status).toHaveTextContent("正在检索，已找到 3 个来源"));

    // 同一状态里计数变化不再播报
    rerender(<AgentWaitStates phase="searching" count={5} />);
    expect(status).toHaveTextContent("已找到 3 个来源");
  });

  it("同一状态内轮换短语不播报", async () => {
    vi.useFakeTimers();
    render(<AgentWaitStates phase="thinking" phrases={["甲短语", "乙短语"]} interval={600} />);
    const status = screen.getByRole("status");
    await act(async () => {
      await Promise.resolve();
    });
    expect(status).toHaveTextContent("甲短语");
    await act(async () => {
      vi.advanceTimersByTime(700);
    });
    expect(status).toHaveTextContent("甲短语");
    expect(status).not.toHaveTextContent("乙短语");
  });

  it("调用工具时显示工具名和已用时；idle 时不播报", async () => {
    const { container, rerender } = render(<AgentWaitStates phase="calling" detail="search_docs" startedAt={Date.now() - 2500} />);
    expect(container).toHaveTextContent("search_docs");
    expect(container.textContent).toMatch(/\d+\.\d 秒/);
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("正在调用工具，search_docs"));

    rerender(<AgentWaitStates phase="idle" />);
    await waitFor(() => expect(screen.getByRole("status")).toBeEmptyDOMElement());
    expect(container.querySelector("[data-phase='idle']")).toBeInTheDocument();
  });
});

describe("ImageGeneration 生图进度", () => {
  it("生成中：画框名称、忙碌态和真实步数进度条", () => {
    const { container } = render(
      <ImageGeneration status="generating" step={12} totalSteps={30} prompt="远山日出" />
    );
    expect(screen.getByRole("img", { name: "正在生成：远山日出" })).toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute("aria-busy", "true");
    const bar = screen.getByRole("progressbar", { name: "生成进度" });
    expect(bar).toHaveAttribute("aria-valuenow", "12");
    expect(bar).toHaveAttribute("aria-valuetext", "第 12 步，共 30 步");
  });

  it("没有真实步数时不出现进度条", () => {
    render(<ImageGeneration status="generating" prompt="远山日出" />);
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("取消后转为已取消，焦点移到重新生成", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    const onRegenerate = vi.fn();
    const { rerender } = render(<ImageGeneration status="generating" onCancel={onCancel} onRegenerate={onRegenerate} />);
    await user.click(screen.getByRole("button", { name: "取消" }));
    expect(onCancel).toHaveBeenCalledTimes(1);

    rerender(<ImageGeneration status="cancelled" onCancel={onCancel} onRegenerate={onRegenerate} />);
    const regenerate = screen.getByRole("button", { name: "重新生成" });
    await waitFor(() => expect(regenerate).toHaveFocus());
    expect(screen.queryByRole("button", { name: "取消" })).not.toBeInTheDocument();
    await user.click(regenerate);
    expect(onRegenerate).toHaveBeenCalledTimes(1);
  });

  it("失败时写出原因并可以重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(<ImageGeneration status="failed" error="显存不足" onRetry={onRetry} />);
    expect(screen.getAllByText(/显存不足/).length).toBeGreaterThan(0);
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("完成时换成图片描述、放快门音", () => {
    const { container, rerender } = render(<ImageGeneration status="refining" prompt="远山日出" alt="远山和朝阳" />);
    rerender(<ImageGeneration status="done" prompt="远山日出" alt="远山和朝阳" />);
    expect(screen.getByRole("img", { name: "远山和朝阳" })).toBeInTheDocument();
    expect(container.firstElementChild).not.toHaveAttribute("aria-busy");
    expect(playSound).toHaveBeenCalledWith("shutter");
  });
});

describe("AssistantSidebar 助手侧栏", () => {
  const PAGE: AssistantContextItem[] = [{ id: "page", kind: "page", label: "退款政策" }];

  it("宽屏是带名称的地标，回车发送并带上上下文", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    render(<AssistantSidebar defaultContext={PAGE} onSend={onSend} />);
    expect(screen.getByRole("complementary", { name: "助手" })).toBeInTheDocument();
    const input = screen.getByRole("textbox", { name: "给助手发消息" });
    await user.type(input, "概括一下{Enter}");
    expect(onSend).toHaveBeenCalledWith("概括一下", PAGE);
    expect(playSound).toHaveBeenCalledWith("send");
    expect(input).toHaveValue("");
  });

  it("Shift 加回车换行，输入法选字时回车不发送", async () => {
    const onSend = vi.fn();
    render(<AssistantSidebar onSend={onSend} />);
    const input = screen.getByRole("textbox", { name: "给助手发消息" });
    fireEvent.change(input, { target: { value: "你好" } });
    fireEvent.keyDown(input, { key: "Enter", shiftKey: true });
    fireEvent.keyDown(input, { key: "Enter", keyCode: 229 });
    expect(onSend).not.toHaveBeenCalled();
  });

  it("移除上下文胶囊：非受控自己删，受控只回调", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<AssistantSidebar defaultContext={PAGE} />);
    await user.click(screen.getByRole("button", { name: "移除上下文：退款政策" }));
    await waitFor(() => expect(screen.queryByRole("button", { name: "移除上下文：退款政策" })).not.toBeInTheDocument());
    unmount();

    const onContextChange = vi.fn();
    render(<AssistantSidebar context={PAGE} onContextChange={onContextChange} />);
    await user.click(screen.getByRole("button", { name: "移除上下文：退款政策" }));
    expect(onContextChange).toHaveBeenCalledWith([]);
    expect(screen.getByRole("button", { name: "移除上下文：退款政策" })).toBeInTheDocument();
  });

  it("⌘J 切换收起和展开，收起后留窄栏按钮", async () => {
    const onOpenChange = vi.fn();
    function Harness() {
      const [open, setOpen] = React.useState(true);
      return (
        <AssistantSidebar
          open={open}
          onOpenChange={(next) => {
            onOpenChange(next);
            setOpen(next);
          }}
          unread
        />
      );
    }
    render(<Harness />);
    fireEvent.keyDown(window, { key: "j", metaKey: true });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    const rail = await screen.findByRole("button", { name: "展开助手，有新消息" });
    fireEvent.click(rail);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    fireEvent.keyDown(window, { key: "j", ctrlKey: true });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("宽度分隔条用方向键调整，有上下限", async () => {
    const onWidthChange = vi.fn();
    render(<AssistantSidebar defaultWidth={360} minWidth={320} maxWidth={400} onWidthChange={onWidthChange} />);
    const separator = screen.getByRole("separator", { name: "调整助手宽度" });
    expect(separator).toHaveAttribute("aria-valuenow", "360");
    fireEvent.keyDown(separator, { key: "ArrowLeft" });
    expect(onWidthChange).toHaveBeenLastCalledWith(376);
    fireEvent.keyDown(separator, { key: "End" });
    expect(onWidthChange).toHaveBeenLastCalledWith(400);
    fireEvent.keyDown(separator, { key: "ArrowLeft" });
    expect(onWidthChange).toHaveBeenLastCalledWith(400);
  });

  it("覆盖层是模态对话框，Escape 关闭", async () => {
    const onOpenChange = vi.fn();
    render(<AssistantSidebar mode="overlay" defaultOpen onOpenChange={onOpenChange} />);
    const dialog = screen.getByRole("dialog", { name: "助手" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("生成中显示等待态和停止按钮，完成后播报并放接收音", async () => {
    const user = userEvent.setup();
    const onStop = vi.fn();
    const messages = [{ id: "u1", role: "user" as const, content: "你好" }];
    const { rerender } = render(<AssistantSidebar messages={messages} status="streaming" onStop={onStop} />);
    expect(screen.getByRole("log", { name: "对话记录" })).toHaveAttribute("aria-busy", "true");
    await user.click(screen.getByRole("button", { name: "停止生成" }));
    expect(onStop).toHaveBeenCalled();

    rerender(
      <AssistantSidebar
        messages={[...messages, { id: "a1", role: "assistant", content: "你好，有什么可以帮你" }]}
        status="done"
        onStop={onStop}
      />
    );
    await waitFor(() => expect(screen.getByText("助手已回复")).toBeInTheDocument());
    expect(playSound).toHaveBeenCalledWith("receive");
  });

  it("出错时给出原因和重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(<AssistantSidebar status="error" error="网络断开" onRetry={onRetry} />);
    expect(screen.getAllByText(/网络断开/).length).toBeGreaterThan(0);
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalled();
  });
});
