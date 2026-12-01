import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CopyButton } from "@/registry/motion/copy-button/component";
import { NotificationBell } from "@/registry/motion/notification-bell/component";
import { SendButton } from "@/registry/motion/send-button/component";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("CopyButton 复制按钮", () => {
  it("复制成功后回到原样，可以再复制一次", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(window, "isSecureContext", { configurable: true, value: true });
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    const onCopy = vi.fn();
    render(<CopyButton value={() => "abc"} timeout={30} onCopy={onCopy} />);

    await user.click(screen.getByRole("button", { name: "复制" }));
    expect(writeText).toHaveBeenCalledWith("abc");
    expect(onCopy).toHaveBeenCalledWith("abc");
    expect(screen.getByRole("button", { name: "已复制" })).toHaveAttribute("data-state", "copied");

    await waitFor(() => expect(screen.getByRole("button", { name: "复制" })).toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: "复制" }));
    expect(onCopy).toHaveBeenCalledTimes(2);
  });

  it("剪贴板失败时不报已复制", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockRejectedValue(new Error("blocked"));
    Object.defineProperty(window, "isSecureContext", { configurable: true, value: true });
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    const onCopy = vi.fn();
    render(<CopyButton value="abc" onCopy={onCopy} />);
    await user.click(screen.getByRole("button", { name: "复制" }));
    expect(onCopy).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "复制" })).toHaveAttribute("data-state", "failed");
    expect(screen.getByText("复制失败，请手动选择内容")).toBeInTheDocument();
  });
});

describe("SendButton 发送按钮", () => {
  it("发送完成后回到纸飞机，可以再发一次", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn().mockResolvedValue(undefined);
    render(<SendButton holdMs={40} onSend={onSend} />);
    await user.click(screen.getByRole("button", { name: "发送" }));
    expect(onSend).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.getByRole("button", { name: "已发送" })).toHaveAttribute("data-state", "sent"));
    await waitFor(() => expect(screen.getByRole("button", { name: "发送" })).toHaveAttribute("data-state", "idle"));
    await user.click(screen.getByRole("button", { name: "发送" }));
    expect(onSend).toHaveBeenCalledTimes(2);
  });

  it("发送失败时不画完成，按钮可以再点", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn().mockRejectedValue(new Error("offline"));
    render(<SendButton onSend={onSend} />);
    await user.click(screen.getByRole("button", { name: "发送" }));
    await waitFor(() => expect(screen.getByText("没有发出去")).toBeInTheDocument());
    expect(screen.getByRole("button", { name: "发送" })).toHaveAttribute("data-state", "idle");
    expect(screen.getByRole("button", { name: "发送" })).toBeEnabled();
  });
});

describe("NotificationBell 通知铃铛", () => {
  it("未读增加时重播摆动，按下后交给外部清零", async () => {
    const user = userEvent.setup();
    const onCountChange = vi.fn();
    const { rerender } = render(<NotificationBell count={1} onCountChange={onCountChange} />);
    const bell = screen.getByRole("button", { name: "通知，1 条未读" });
    expect(bell).toHaveAttribute("data-ring", "0");

    rerender(<NotificationBell count={2} onCountChange={onCountChange} />);
    expect(screen.getByRole("button", { name: "通知，2 条未读" })).toHaveAttribute("data-ring", "1");
    expect(screen.getByRole("button", { name: "通知，2 条未读" })).toHaveTextContent("2");

    await user.click(screen.getByRole("button", { name: "通知，2 条未读" }));
    expect(onCountChange).toHaveBeenCalledWith(0);
    expect(screen.getByRole("button", { name: "通知，2 条未读" })).toBeInTheDocument();

    rerender(<NotificationBell count={12} max={9} onCountChange={onCountChange} />);
    expect(screen.getByRole("button", { name: "通知，12 条未读" })).toHaveTextContent("9+");
  });

  it("未受控时按下就清零，禁用后不再清", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<NotificationBell defaultCount={2} />);
    await user.click(screen.getByRole("button", { name: "通知，2 条未读" }));
    expect(screen.getByRole("button", { name: "通知" })).toBeInTheDocument();

    rerender(<NotificationBell count={2} disabled />);
    expect(screen.getByRole("button", { name: "通知，2 条未读" })).toBeDisabled();
  });
});
