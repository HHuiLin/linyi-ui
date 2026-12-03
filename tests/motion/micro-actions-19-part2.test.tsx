import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MotionConfig } from "motion/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { playSound } from "@/lib/sound";
import { MuteToggle } from "@/registry/motion/mute-toggle/component";
import { LockToggle } from "@/registry/motion/lock-toggle/component";
import { StatusIcon, type StatusIconState } from "@/registry/motion/status-icon/component";
import { MessageStatus } from "@/registry/motion/message-status/component";
import { ReactionPicker } from "@/registry/motion/reaction-picker/component";
import { PollVote, type PollVoteOption } from "@/registry/motion/poll-vote/component";
import {
  ConfettiBurst,
  clearConfetti,
  confettiBurst,
} from "@/registry/motion/confetti-burst/component";
import { ClickBurst, type ClickBurstHandle } from "@/registry/motion/click-burst/component";

vi.mock("@/lib/sound", () => ({ playSound: vi.fn() }));

/** 模拟手机竖向滑过控件（位移 60px > TAP_SLOP 8px 后抬手触发 click） */
function swipeOverAndClick(el: Element) {
  fireEvent.pointerDown(el, { pointerId: 1, pointerType: "touch", clientX: 100, clientY: 100 });
  fireEvent.pointerMove(el, { pointerId: 1, pointerType: "touch", clientX: 102, clientY: 160 });
  fireEvent.pointerUp(el, { pointerId: 1, pointerType: "touch", clientX: 102, clientY: 160 });
  fireEvent.click(el, { detail: 1 });
}

afterEach(() => {
  clearConfetti();
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe("MuteToggle 静音开关", () => {
  it("点击切换静音态，名称稳定并通过 aria-pressed 与播报传达，多实例遮罩 ID 不冲突", async () => {
    const user = userEvent.setup();
    const onMutedChange = vi.fn();
    const { container } = render(
      <div>
        <MuteToggle onMutedChange={onMutedChange} />
        <MuteToggle label="副声道静音" />
      </div>
    );

    const masks = container.querySelectorAll("mask");
    expect(masks.length).toBe(2);
    expect(masks[0].id).not.toBe(masks[1].id);

    const btn = screen.getByRole("button", { name: "静音" });
    expect(btn).toHaveAttribute("aria-pressed", "false");
    expect(btn).toHaveAttribute("data-state", "unmuted");

    await user.click(btn);
    expect(btn).toHaveAttribute("aria-pressed", "true");
    expect(btn).toHaveAttribute("data-state", "muted");
    expect(btn).toHaveAccessibleName("静音");
    expect(onMutedChange).toHaveBeenLastCalledWith(true);

    await user.click(btn);
    expect(btn).toHaveAttribute("aria-pressed", "false");
    expect(onMutedChange).toHaveBeenLastCalledWith(false);
  });

  it("竖向滑过不触发静音且不播放音效", () => {
    const onMutedChange = vi.fn();
    render(<MuteToggle muted={false} sound onMutedChange={onMutedChange} />);
    swipeOverAndClick(screen.getByRole("button", { name: "静音" }));
    expect(onMutedChange).not.toHaveBeenCalled();
    expect(playSound).not.toHaveBeenCalled();
  });
});

describe("LockToggle 锁定开关", () => {
  it("支持默认锁定态切换、播报与切换前异步校验拦截", async () => {
    const user = userEvent.setup();
    const onLockedChange = vi.fn();
    const onBeforeToggle = vi
      .fn()
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true);

    render(
      <LockToggle
        defaultLocked
        onBeforeToggle={onBeforeToggle}
        onLockedChange={onLockedChange}
        sound
      />
    );

    const btn = screen.getByRole("button", { name: "锁定" });
    expect(btn).toHaveAttribute("aria-pressed", "true");
    expect(btn).toHaveAttribute("data-state", "locked");

    // 第一次校验返回 false，保持锁定
    await user.click(btn);
    expect(btn).toHaveAttribute("aria-pressed", "true");
    expect(onLockedChange).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toHaveTextContent("无法切换锁定状态");

    // 第二次校验通过，解锁成功
    await user.click(btn);
    expect(btn).toHaveAttribute("aria-pressed", "false");
    expect(btn).toHaveAttribute("data-state", "unlocked");
    expect(onLockedChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole("status")).toHaveTextContent("已解锁");
    expect(playSound).toHaveBeenCalled();
  });

  it("竖向滑过不触发锁定切换，减弱动效模式正常切换", async () => {
    const user = userEvent.setup();
    const onLockedChange = vi.fn();
    render(
      <MotionConfig reducedMotion="always">
        <LockToggle defaultLocked={false} sound onLockedChange={onLockedChange} />
      </MotionConfig>
    );
    const btn = screen.getByRole("button", { name: "锁定" });
    swipeOverAndClick(btn);
    expect(onLockedChange).not.toHaveBeenCalled();
    expect(playSound).not.toHaveBeenCalled();

    await user.click(btn);
    expect(btn).toHaveAttribute("aria-pressed", "true");
  });
});

describe("StatusIcon 状态图标", () => {
  it("在五态间连续切换并更新语义标签，支持 decorative 与 live 播报", () => {
    const states: Array<{ state: StatusIconState; label: string }> = [
      { state: "idle", label: "空闲" },
      { state: "syncing", label: "同步中" },
      { state: "success", label: "已完成" },
      { state: "warning", label: "需要注意" },
      { state: "error", label: "失败" },
    ];

    const { rerender } = render(<StatusIcon status="idle" live />);
    for (const item of states) {
      rerender(<StatusIcon status={item.state} live />);
      const icon = screen.getByRole("img", { name: item.label });
      expect(icon).toHaveAttribute("data-status", item.state);
      expect(screen.getByRole("status")).toHaveTextContent(item.label);
    }

    rerender(<StatusIcon status="success" decorative />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("减弱动效模式下所有状态正常渲染无异常", () => {
    render(
      <MotionConfig reducedMotion="always">
        <StatusIcon status="syncing" size={28} />
      </MotionConfig>
    );
    expect(screen.getByRole("img", { name: "同步中" })).toHaveAttribute("data-status", "syncing");
  });
});

describe("MessageStatus 消息送达状态", () => {
  it("纯图标模式输出 role=img 与中文标签，显示文字时由可见文字承担读屏", () => {
    const { rerender } = render(<MessageStatus status="sending" />);
    expect(screen.getByRole("img", { name: "发送中" })).toHaveAttribute("data-status", "sending");

    rerender(<MessageStatus status="sent" />);
    expect(screen.getByRole("img", { name: "已发送" })).toHaveAttribute("data-status", "sent");

    rerender(<MessageStatus status="delivered" />);
    expect(screen.getByRole("img", { name: "已送达" })).toHaveAttribute("data-status", "delivered");

    rerender(<MessageStatus status="read" showLabel readTone="info" surfaceColor="var(--bg-well)" />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText("已读")).toBeInTheDocument();
    const root = document.querySelector('[data-slot="message-status"]') as HTMLElement | null;
    expect(root?.style.getPropertyValue("--message-status-halo")).toBe("var(--bg-well)");
  });
});

describe("ReactionPicker 表情回应器", () => {
  it("键盘展开并支持左右/Home/End 漫游，选中与再点取消更新状态并归还焦点", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <MotionConfig reducedMotion="always">
        <ReactionPicker count={5} onValueChange={onValueChange} />
      </MotionConfig>
    );

    const trigger = screen.getByRole("button", { name: "添加表情回应" });
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "ArrowUp" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    const likeOpt = screen.getByRole("button", { name: "赞" });
    const loveOpt = screen.getByRole("button", { name: "喜欢" });
    const celebrateOpt = screen.getByRole("button", { name: "庆祝" });

    likeOpt.focus();
    fireEvent.keyDown(likeOpt, { key: "ArrowRight" });
    expect(loveOpt).toHaveFocus();
    fireEvent.keyDown(loveOpt, { key: "End" });
    expect(celebrateOpt).toHaveFocus();
    fireEvent.keyDown(celebrateOpt, { key: "Home" });
    expect(likeOpt).toHaveFocus();

    await user.click(loveOpt);
    expect(onValueChange).toHaveBeenLastCalledWith("love");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveAccessibleName("已回应：喜欢");
    expect(screen.getByRole("status")).toHaveTextContent("已回应：喜欢");
    expect(trigger).toHaveFocus();

    // 再次打开并点同一项取消回应
    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "喜欢" }));
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByRole("status")).toHaveTextContent("已取消回应");
  });

  it("点击外部与 Escape 收起，竖向滑过不打开托盘", async () => {
    const user = userEvent.setup();
    render(
      <div>
        <ReactionPicker sound />
        <button type="button">外部空白</button>
      </div>
    );
    const trigger = screen.getByRole("button", { name: "添加表情回应" });
    swipeOverAndClick(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(playSound).not.toHaveBeenCalled();

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const tray = screen.getByRole("group", { name: "选择表情回应" });
    expect(tray.style.clipPath).toBe("");
    fireEvent.focus(screen.getByRole("button", { name: "大笑" }));
    expect(screen.getByText("大笑")).toBeInTheDocument();
    fireEvent.pointerDown(screen.getByRole("button", { name: "外部空白" }));
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});

describe("PollVote 快捷投票", () => {
  const options: PollVoteOption[] = [
    { id: "a", label: "方案甲", votes: 3 },
    { id: "b", label: "方案乙", votes: 1 },
    { id: "c", label: "方案丙", votes: 0 },
  ];

  it("一键投票后展示占比与总票数，支持改投、再点撤销与上下键切换焦点", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <MotionConfig reducedMotion="always">
        <PollVote
          question="选择发布节奏"
          options={options}
          allowChange
          allowClear
          onValueChange={onValueChange}
        />
      </MotionConfig>
    );

    const optA = screen.getByRole("button", { name: "方案甲" });
    const optB = screen.getByRole("button", { name: "方案乙" });
    const optC = screen.getByRole("button", { name: "方案丙" });

    optA.focus();
    fireEvent.keyDown(optA, { key: "ArrowDown" });
    expect(optB).toHaveFocus();
    fireEvent.keyDown(optB, { key: "End" });
    expect(optC).toHaveFocus();
    fireEvent.keyDown(optC, { key: "Home" });
    expect(optA).toHaveFocus();

    await user.click(optA);
    expect(onValueChange).toHaveBeenLastCalledWith("a");
    expect(optA).toHaveAttribute("aria-pressed", "true");
    expect(optA).toHaveAccessibleName("方案甲，占 80%");
    expect(screen.getByRole("status")).toHaveTextContent("已投给 方案甲");

    // 改投方案乙
    await user.click(optB);
    expect(onValueChange).toHaveBeenLastCalledWith("b");
    expect(optB).toHaveAttribute("aria-pressed", "true");
    expect(optB).toHaveAccessibleName("方案乙，占 40%");

    // 再点方案乙撤销
    await user.click(optB);
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByRole("status")).toHaveTextContent("已撤销投票");
  });

  it("总票数为零时不出现 NaN；禁止改投时锁定其余选项；竖滑不误投", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const zeroOptions: PollVoteOption[] = [
      { id: "x", label: "甲项", votes: 0 },
      { id: "y", label: "乙项", votes: 0 },
    ];
    render(
      <MotionConfig reducedMotion="always">
        <PollVote
          question="零票投票"
          options={zeroOptions}
          allowChange={false}
          sound
          onValueChange={onValueChange}
        />
      </MotionConfig>
    );

    const optX = screen.getByRole("button", { name: "甲项" });
    swipeOverAndClick(optX);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(playSound).not.toHaveBeenCalled();

    await user.click(optX);
    expect(optX).toHaveAccessibleName("甲项，占 100%");
    const optY = screen.getByRole("button", { name: "乙项，占 0%" });
    expect(optY).toBeDisabled();
  });
});

describe("ConfettiBurst 礼花绽放", () => {
  it("命令式调用按需挂载画布，清理时卸载并兑现 Promise；减弱动效直接静默返回", async () => {
    // 减弱动效分支：不挂载画布并立刻兑现
    await confettiBurst({ reducedMotion: true, count: 20 });
    expect(document.querySelector('[data-slot="confetti-canvas"]')).toBeNull();

    // 正常触发：挂载只读透传画布，清理后卸载
    const promise = confettiBurst({ count: 16, origin: { x: 200, y: 200 } });
    const canvas = document.querySelector('[data-slot="confetti-canvas"]');
    expect(canvas).not.toBeNull();
    expect(canvas).toHaveAttribute("aria-hidden", "true");
    expect((canvas as HTMLElement).style.pointerEvents).toBe("none");

    clearConfetti();
    await promise;
    expect(document.querySelector('[data-slot="confetti-canvas"]')).toBeNull();
  });

  it("声明式触发件响应点击并拦截竖向滑过", async () => {
    const user = userEvent.setup();
    const onBurst = vi.fn();
    render(
      <MotionConfig reducedMotion="always">
        <ConfettiBurst label="放礼花" sound onBurst={onBurst} />
      </MotionConfig>
    );
    const btn = screen.getByRole("button", { name: "放礼花" });
    swipeOverAndClick(btn);
    expect(onBurst).not.toHaveBeenCalled();
    expect(playSound).not.toHaveBeenCalled();

    await user.click(btn);
    expect(onBurst).toHaveBeenCalledTimes(1);
    expect(playSound).toHaveBeenCalledWith("success");
  });
});

describe("ClickBurst 点击爆点", () => {
  it("点击子元素生成爆点粒子且不拦子事件，到期自动清理；支持 enabled 与 ref 手动触发", () => {
    vi.useFakeTimers();
    const onChildClick = vi.fn();
    const burstRef = React.createRef<ClickBurstHandle>();

    const { rerender } = render(
      <ClickBurst ref={burstRef} count={8}>
        <button type="button" onClick={onChildClick}>
          完成
        </button>
      </ClickBurst>
    );

    const btn = screen.getByRole("button", { name: "完成" });
    fireEvent.click(btn, { detail: 0 });
    expect(onChildClick).toHaveBeenCalledTimes(1);
    expect(document.querySelectorAll('[data-slot="click-burst-group"]').length).toBe(1);

    act(() => {
      vi.advanceTimersByTime(800);
    });
    expect(document.querySelectorAll('[data-slot="click-burst-group"]').length).toBe(0);

    // enabled={false} 时不产生爆点，但子点击仍生效
    rerender(
      <ClickBurst ref={burstRef} enabled={false} count={8}>
        <button type="button" onClick={onChildClick}>
          完成
        </button>
      </ClickBurst>
    );
    fireEvent.click(btn, { detail: 1 });
    expect(onChildClick).toHaveBeenCalledTimes(2);
    expect(document.querySelectorAll('[data-slot="click-burst-group"]').length).toBe(0);

    // ref 手动补放一次
    act(() => {
      burstRef.current?.burst();
    });
    expect(document.querySelectorAll('[data-slot="click-burst-group"]').length).toBe(1);
  });

  it("减弱动效与竖向滑过均不触发爆点", () => {
    const onChildClick = vi.fn();
    const { rerender } = render(
      <ClickBurst sound>
        <button type="button" onClick={onChildClick}>
          触发
        </button>
      </ClickBurst>
    );

    const btn = screen.getByRole("button", { name: "触发" });
    swipeOverAndClick(btn);
    expect(document.querySelectorAll('[data-slot="click-burst-group"]').length).toBe(0);
    expect(playSound).not.toHaveBeenCalled();

    rerender(
      <MotionConfig reducedMotion="always">
        <ClickBurst sound>
          <button type="button" onClick={onChildClick}>
            触发
          </button>
        </ClickBurst>
      </MotionConfig>
    );
    fireEvent.click(screen.getByRole("button", { name: "触发" }), { detail: 1 });
    expect(onChildClick).toHaveBeenCalledTimes(1);
    expect(document.querySelectorAll('[data-slot="click-burst-group"]').length).toBe(0);
  });
});

describe("阶段 19 收口：快捷投票竖向滑过防误触", () => {
  it("竖向滑过选项不投票", () => {
    const onValueChange = vi.fn();
    render(
      <PollVote
        question="选择发布节奏"
        options={[
          { id: "a", label: "方案甲", votes: 3 },
          { id: "b", label: "方案乙", votes: 1 },
        ]}
        onValueChange={onValueChange}
      />
    );
    swipeOverAndClick(screen.getByRole("button", { name: "方案甲" }));
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "方案甲" })).not.toHaveAttribute("aria-pressed", "true");
  });
});
