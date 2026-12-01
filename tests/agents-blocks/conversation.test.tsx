import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MotionConfig } from "motion/react";
import { MessageScroller } from "@/registry/agents/message-scroller/component";
import { VoiceNote } from "@/registry/agents/voice-note/component";
import { OtpInput } from "@/registry/blocks/otp-input/component";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("MessageScroller 对话滚动", () => {
  it("上滑后新增内容不再拉回底部，回到最新后重新跟随", () => {
    const scrollTo = vi.fn();
    const original = HTMLElement.prototype.scrollTo;
    HTMLElement.prototype.scrollTo = scrollTo;
    try {
      const { rerender } = render(
        <MessageScroller>
          <p>甲</p>
        </MessageScroller>
      );
      const log = screen.getByRole("log", { name: "对话记录" });
      expect(log).toHaveAttribute("data-following", "true");
      expect(scrollTo).toHaveBeenCalled();
      scrollTo.mockClear();

      fireEvent.wheel(log, { deltaY: -40 });
      expect(log).toHaveAttribute("data-following", "false");
      expect(screen.getByRole("button", { name: "回到最新" })).toBeInTheDocument();

      rerender(
        <MessageScroller>
          <p>甲</p>
          <p>新的一行</p>
        </MessageScroller>
      );
      expect(scrollTo).not.toHaveBeenCalled();
      expect(log).toHaveAttribute("data-following", "false");

      fireEvent.click(screen.getByRole("button", { name: "回到最新" }));
      expect(log).toHaveAttribute("data-following", "true");
      expect(scrollTo).toHaveBeenCalled();
    } finally {
      HTMLElement.prototype.scrollTo = original;
    }
  });

  it("上方向键放开跟随，End 回到底部", () => {
    const scrollTo = vi.fn();
    const original = HTMLElement.prototype.scrollTo;
    HTMLElement.prototype.scrollTo = scrollTo;
    try {
      render(
        <MessageScroller>
          <p>甲</p>
        </MessageScroller>
      );
      const log = screen.getByRole("log", { name: "对话记录" });
      fireEvent.keyDown(log, { key: "ArrowUp" });
      expect(log).toHaveAttribute("data-following", "false");
      fireEvent.keyDown(log, { key: "End" });
      expect(log).toHaveAttribute("data-following", "true");
    } finally {
      HTMLElement.prototype.scrollTo = original;
    }
  });
});

describe("VoiceNote 语音条", () => {
  it("从圆钮张开后可以发送或丢弃，组件不读取麦克风", async () => {
    const user = userEvent.setup();
    const onRecordStart = vi.fn();
    const onSend = vi.fn();
    const onDiscard = vi.fn();
    render(<VoiceNote onRecordStart={onRecordStart} onSend={onSend} onDiscard={onDiscard} />);

    await user.click(screen.getByRole("button", { name: "开始录音" }));
    expect(onRecordStart).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.getByRole("button", { name: "发送语音" })).toHaveFocus());

    await user.keyboard("{Escape}");
    expect(onDiscard).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "开始录音" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "开始录音" }));
    await user.click(screen.getByRole("button", { name: "发送语音" }));
    expect(onSend).toHaveBeenCalledTimes(1);
    expect(onSend.mock.calls[0][0]).toEqual(expect.any(Number));
    expect(screen.getByText("语音已发送")).toBeInTheDocument();
  });

  it("禁用后不能开始", () => {
    render(<VoiceNote disabled />);
    expect(screen.getByRole("button", { name: "开始录音" })).toBeDisabled();
  });
});

describe("OtpInput 按位滚入", () => {
  it("输入的数字出现在格子里", async () => {
    const user = userEvent.setup();
    render(
      <MotionConfig reducedMotion="always">
        <OtpInput />
      </MotionConfig>
    );
    const first = screen.getByRole("textbox", { name: "第 1 位验证码" });
    await user.type(first, "7");
    expect(first).toHaveValue("7");
    expect(first.parentElement?.querySelector("[aria-hidden='true']")).toHaveTextContent("7");
    expect(screen.getByRole("textbox", { name: "第 2 位验证码" })).toHaveFocus();
  });
});
