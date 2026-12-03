import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MotionConfig } from "motion/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { playSound } from "@/lib/sound";
import { LikeButton } from "@/registry/motion/like-button/component";
import { BookmarkButton } from "@/registry/motion/bookmark-button/component";
import { UpvoteButton } from "@/registry/motion/upvote-button/component";
import { FollowButton } from "@/registry/motion/follow-button/component";
import { CartButton } from "@/registry/motion/cart-button/component";
import { DeleteButton } from "@/registry/motion/delete-button/component";
import { RefreshButton } from "@/registry/motion/refresh-button/component";
import { ShareButton, type ShareActionItem } from "@/registry/motion/share-button/component";

vi.mock("@/lib/sound", () => ({ playSound: vi.fn() }));

/** 模拟手机竖向滑过按钮（位移 60px > TAP_SLOP 8px 后抬手触发 click） */
function swipeOverAndClick(el: Element) {
  fireEvent.pointerDown(el, { pointerId: 1, pointerType: "touch", clientX: 100, clientY: 100 });
  fireEvent.pointerMove(el, { pointerId: 1, pointerType: "touch", clientX: 102, clientY: 160 });
  fireEvent.pointerUp(el, { pointerId: 1, pointerType: "touch", clientX: 102, clientY: 160 });
  fireEvent.click(el, { detail: 1 });
}

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe("LikeButton 点赞按钮", () => {
  it("点击切换点赞与取消，计数按规则加减并播报，支持缩写", async () => {
    const user = userEvent.setup();
    const onLikedChange = vi.fn();
    render(<LikeButton count={1200} compactNumber="en" onLikedChange={onLikedChange} />);
    const button = screen.getByRole("button", { name: "点赞" });
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(button).toHaveAttribute("data-count", "1.2k");

    await user.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(onLikedChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole("status")).toHaveTextContent("已点赞，共 1201 赞");

    await user.click(button);
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(onLikedChange).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole("status")).toHaveTextContent("已取消点赞");
  });

  it("受控模式下只回调；竖向滑过不触发点赞也不发声", () => {
    const onLikedChange = vi.fn();
    render(<LikeButton liked={false} count={10} sound onLikedChange={onLikedChange} />);
    const button = screen.getByRole("button", { name: "点赞" });
    swipeOverAndClick(button);
    expect(onLikedChange).not.toHaveBeenCalled();
    expect(playSound).not.toHaveBeenCalled();
  });
});

describe("BookmarkButton 收藏按钮", () => {
  it("名称稳定靠 aria-pressed 表达状态，支持条目名与纯图标", async () => {
    const user = userEvent.setup();
    const onBookmarkedChange = vi.fn();
    render(<BookmarkButton itemName="设计手册" onBookmarkedChange={onBookmarkedChange} />);
    const button = screen.getByRole("button", { name: "收藏设计手册" });
    expect(button).toHaveAttribute("aria-pressed", "false");

    await user.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(button).toHaveAccessibleName("收藏设计手册");
    expect(screen.getByRole("status")).toHaveTextContent("已收藏设计手册");

    await user.click(button);
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("status")).toHaveTextContent("已取消收藏设计手册");
  });

  it("竖向滑过不触发收藏", () => {
    const onBookmarkedChange = vi.fn();
    render(<BookmarkButton sound onBookmarkedChange={onBookmarkedChange} />);
    swipeOverAndClick(screen.getByRole("button", { name: "收藏" }));
    expect(onBookmarkedChange).not.toHaveBeenCalled();
    expect(playSound).not.toHaveBeenCalled();
  });
});

describe("UpvoteButton 赞同按钮", () => {
  it("支持横竖方向标记与票数切换，减弱动效可正常更新", async () => {
    const user = userEvent.setup();
    const onUpvotedChange = vi.fn();
    render(
      <MotionConfig reducedMotion="always">
        <UpvoteButton count={41} orientation="vertical" onUpvotedChange={onUpvotedChange} />
      </MotionConfig>
    );
    const button = screen.getByRole("button", { name: "赞同" });
    expect(button).toHaveAttribute("data-orientation", "vertical");
    expect(button).toHaveAttribute("aria-pressed", "false");

    await user.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(onUpvotedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("status")).toHaveTextContent("已赞同，共 42 票");
  });

  it("正常动效下点赞时顶缘生成 +1 飘浮提示，播完后自动清理", async () => {
    vi.useFakeTimers();
    render(
      <MotionConfig reducedMotion="never">
        <UpvoteButton count={42} />
      </MotionConfig>
    );
    const button = screen.getByRole("button", { name: "赞同" });
    expect(screen.queryByText("+1")).not.toBeInTheDocument();

    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("+1")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1050);
    });
    expect(screen.queryByText("+1")).not.toBeInTheDocument();
  });

  it("竖向滑过不触发赞同", () => {
    const onUpvotedChange = vi.fn();
    render(<UpvoteButton count={8} sound onUpvotedChange={onUpvotedChange} />);
    swipeOverAndClick(screen.getByRole("button", { name: "赞同" }));
    expect(onUpvotedChange).not.toHaveBeenCalled();
    expect(playSound).not.toHaveBeenCalled();
  });
});

describe("FollowButton 关注按钮", () => {
  it("按三拍完成关注后展开为已关注，再点击取消；支持异步失败回退", async () => {
    vi.useFakeTimers();
    const onFollowedChange = vi.fn();
    render(
      <FollowButton
        username="林艺"
        loadingDurationMs={200}
        confirmedDurationMs={150}
        onFollowedChange={onFollowedChange}
      />
    );
    const button = screen.getByRole("button", { name: "关注林艺" });
    expect(button).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveAttribute("data-state", "loading");

    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });
    expect(button).toHaveAttribute("data-state", "confirmed");

    await act(async () => {
      await vi.advanceTimersByTimeAsync(150);
    });
    expect(button).toHaveAttribute("data-state", "following");
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("已关注");

    await act(async () => {
      fireEvent.click(button);
    });
    expect(button).toHaveAttribute("data-state", "idle");
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("status")).toHaveTextContent("已取消关注");
  });

  it("异步关注失败时回到未关注并播报失败；减弱动效直接切换", async () => {
    const user = userEvent.setup();
    const fail = vi.fn().mockRejectedValueOnce(new Error("network"));
    const { rerender } = render(
      <MotionConfig reducedMotion="always">
        <FollowButton onFollowedChange={fail} />
      </MotionConfig>
    );
    const button = screen.getByRole("button", { name: "关注" });
    await user.click(button);
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("status")).toHaveTextContent("关注未完成，请重试");

    const ok = vi.fn();
    rerender(
      <MotionConfig reducedMotion="always">
        <FollowButton onFollowedChange={ok} />
      </MotionConfig>
    );
    await user.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(button).toHaveAttribute("data-state", "following");
  });
});

describe("CartButton 加购按钮", () => {
  it("零态点下切为步进器并衔接焦点，支持方向键、Home/End 与清零还焦点", async () => {
    const user = userEvent.setup();
    const onQuantityChange = vi.fn();
    render(<CartButton max={5} onQuantityChange={onQuantityChange} />);

    const addBtn = screen.getByRole("button", { name: "加入购物车" });
    await user.click(addBtn);
    expect(onQuantityChange).toHaveBeenLastCalledWith(1);
    const incBtn = screen.getByRole("button", { name: "增加一件" });
    expect(incBtn).toHaveFocus();
    expect(screen.getByRole("button", { name: "移出购物车" })).toBeInTheDocument();

    await user.keyboard("{ArrowUp}");
    expect(onQuantityChange).toHaveBeenLastCalledWith(2);
    expect(screen.getByRole("button", { name: "减少一件" })).toBeInTheDocument();

    await user.keyboard("{End}");
    expect(onQuantityChange).toHaveBeenLastCalledWith(5);
    expect(incBtn).toBeDisabled();

    await user.keyboard("{Home}");
    expect(onQuantityChange).toHaveBeenLastCalledWith(1);

    await user.click(screen.getByRole("button", { name: "移出购物车" }));
    expect(onQuantityChange).toHaveBeenLastCalledWith(0);
    expect(screen.getByRole("button", { name: "加入购物车" })).toHaveFocus();
  });

  it("竖向滑过不误加购", () => {
    const onQuantityChange = vi.fn();
    render(<CartButton sound onQuantityChange={onQuantityChange} />);
    swipeOverAndClick(screen.getByRole("button", { name: "加入购物车" }));
    expect(onQuantityChange).not.toHaveBeenCalled();
    expect(playSound).not.toHaveBeenCalled();
  });
});

describe("DeleteButton 删除按钮", () => {
  it("展开确认态默认聚焦取消，Escape 取消并归还焦点；确认后走完四态自动复位", async () => {
    vi.useFakeTimers();
    const onDelete = vi.fn();
    render(<DeleteButton minDeletingMs={120} deletedDurationMs={180} onDelete={onDelete} />);

    const trashBtn = screen.getByRole("button", { name: "删除" });
    trashBtn.focus();
    fireEvent.click(trashBtn);

    const cancelBtn = screen.getByRole("button", { name: "取消删除" });
    expect(cancelBtn).toHaveFocus();

    fireEvent.keyDown(cancelBtn, { key: "Escape" });
    expect(screen.getByRole("button", { name: "删除" })).toHaveFocus();

    fireEvent.click(screen.getByRole("button", { name: "删除" }));
    fireEvent.click(screen.getByRole("button", { name: "确认删除" }));
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status")).toHaveTextContent("正在删除");

    await act(async () => {
      await vi.advanceTimersByTimeAsync(120);
    });
    expect(document.querySelector('[data-slot="delete-button"]')).toHaveAttribute("data-state", "deleted");
    expect(screen.getByRole("status")).toHaveTextContent("已删除");

    await act(async () => {
      await vi.advanceTimersByTimeAsync(180);
    });
    expect(screen.getByRole("button", { name: "删除" })).toBeInTheDocument();
  });

  it("点击胶囊外部自动取消；异步失败回到静止并播报", async () => {
    const user = userEvent.setup();
    const fail = vi.fn().mockRejectedValueOnce(new Error("boom"));
    render(
      <MotionConfig reducedMotion="always">
        <div>
          <DeleteButton minDeletingMs={10} onDelete={fail} />
          <button type="button">外部区域</button>
        </div>
      </MotionConfig>
    );

    await user.click(screen.getByRole("button", { name: "删除" }));
    expect(screen.getByRole("button", { name: "确认删除" })).toBeInTheDocument();
    fireEvent.pointerDown(screen.getByRole("button", { name: "外部区域" }));
    expect(screen.getByRole("button", { name: "删除" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "删除" }));
    await user.click(screen.getByRole("button", { name: "确认删除" }));
    expect(await screen.findByRole("button", { name: "删除" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("删除未完成，请重试");
  });
});

describe("RefreshButton 刷新按钮", () => {
  it("点击刷新走完刷新中、滑行转正与已更新后回到静止，可再次触发", async () => {
    vi.useFakeTimers();
    const onRefresh = vi.fn();
    render(<RefreshButton minRefreshMs={200} updatedDurationMs={200} onRefresh={onRefresh} />);

    const button = screen.getByRole("button", { name: /刷新/ });
    fireEvent.click(button);
    expect(onRefresh).toHaveBeenCalledTimes(1);
    expect(button).toHaveAttribute("aria-busy", "true");
    // 进行中重复点击不重入
    fireEvent.click(button);
    expect(onRefresh).toHaveBeenCalledTimes(1);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });
    expect(button).toHaveAttribute("data-state", "settling");

    await act(async () => {
      await vi.advanceTimersByTimeAsync(650);
    });
    expect(button).toHaveAttribute("data-state", "updated");
    expect(screen.getByRole("status")).toHaveTextContent("已更新");

    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });
    expect(button).toHaveAttribute("data-state", "idle");

    // 回到静止后可再次点击
    fireEvent.click(button);
    expect(onRefresh).toHaveBeenCalledTimes(2);
  });

  it("减弱动效跳过滑行直接到已更新；支持纯图标形态与竖滑守卫", async () => {
    vi.useFakeTimers();
    const onRefresh = vi.fn();
    render(
      <MotionConfig reducedMotion="always">
        <RefreshButton showLabel={false} minRefreshMs={100} updatedDurationMs={120} sound onRefresh={onRefresh} />
      </MotionConfig>
    );
    const button = screen.getByRole("button", { name: "刷新" });
    swipeOverAndClick(button);
    expect(onRefresh).not.toHaveBeenCalled();
    expect(playSound).not.toHaveBeenCalled();

    fireEvent.click(button);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100);
    });
    expect(button).toHaveAttribute("data-state", "updated");
  });
});

describe("ShareButton 分享按钮", () => {
  it("键盘展开自动聚焦首项，支持左右键与 Home/End 循环，选中完成后自动收起并归还焦点", async () => {
    vi.useFakeTimers();
    const onCopy = vi.fn();
    const customItems: ShareActionItem[] = [
      { id: "copy", label: "复制链接", doneLabel: "已复制", announcement: "已复制链接", icon: <span>链</span>, onSelect: onCopy },
      { id: "mail", label: "邮件", doneLabel: "已发送", icon: <span>邮</span> },
      { id: "msg", label: "消息", doneLabel: "已分享", icon: <span>信</span> },
    ];
    render(<ShareButton items={customItems} doneDurationMs={200} />);

    const trigger = screen.getByRole("button", { name: "分享" });
    trigger.focus();
    // 键盘触发 click 的 detail 为 0
    fireEvent.click(trigger, { detail: 0 });
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    const copyBtn = screen.getByRole("button", { name: "复制链接" });
    const mailBtn = screen.getByRole("button", { name: "邮件" });
    const msgBtn = screen.getByRole("button", { name: "消息" });
    expect(copyBtn).toHaveFocus();

    fireEvent.keyDown(copyBtn, { key: "ArrowRight" });
    expect(mailBtn).toHaveFocus();
    fireEvent.keyDown(mailBtn, { key: "End" });
    expect(msgBtn).toHaveFocus();
    fireEvent.keyDown(msgBtn, { key: "Home" });
    expect(copyBtn).toHaveFocus();

    await act(async () => {
      fireEvent.click(copyBtn);
    });
    expect(onCopy).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status")).toHaveTextContent("已复制链接");

    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
  });

  it("动作失败时保持展开不误报；Escape 与外部点击收起；竖滑不触发", async () => {
    const user = userEvent.setup();
    const failSelect = vi.fn().mockRejectedValueOnce(new Error("fail"));
    const items: ShareActionItem[] = [
      { id: "copy", label: "复制链接", doneLabel: "已复制", icon: <span>链</span>, onSelect: failSelect },
    ];
    render(
      <MotionConfig reducedMotion="always">
        <div>
          <ShareButton items={items} sound />
          <button type="button">外面</button>
        </div>
      </MotionConfig>
    );

    const trigger = screen.getByRole("button", { name: "分享" });
    swipeOverAndClick(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(playSound).not.toHaveBeenCalled();

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("button", { name: "复制链接" }));
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("status")).toHaveTextContent("复制链接未完成，请重试");

    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
  });
});

describe("阶段 19 收口：手机竖向滑过防误触补测", () => {
  it("竖向滑过关注按钮不进入加载也不回调", () => {
    const onFollowedChange = vi.fn();
    render(<FollowButton username="林艺" sound onFollowedChange={onFollowedChange} />);
    const button = screen.getByRole("button", { name: "关注林艺" });
    swipeOverAndClick(button);
    expect(button).not.toHaveAttribute("aria-busy", "true");
    expect(onFollowedChange).not.toHaveBeenCalled();
    expect(playSound).not.toHaveBeenCalled();
  });

  it("竖向滑过删除按钮不展开确认态", () => {
    const onDelete = vi.fn();
    render(<DeleteButton onDelete={onDelete} />);
    swipeOverAndClick(screen.getByRole("button", { name: "删除" }));
    expect(screen.queryByRole("button", { name: "确认删除" })).not.toBeInTheDocument();
    expect(onDelete).not.toHaveBeenCalled();
  });

  it("竖向滑过刷新按钮不触发刷新", () => {
    const onRefresh = vi.fn();
    render(<RefreshButton onRefresh={onRefresh} />);
    const button = screen.getByRole("button", { name: /刷新/ });
    swipeOverAndClick(button);
    expect(onRefresh).not.toHaveBeenCalled();
    expect(button).not.toHaveAttribute("aria-busy", "true");
  });

  it("竖向滑过分享按钮不展开动作环", () => {
    render(<ShareButton />);
    const trigger = screen.getByRole("button", { name: "分享" });
    swipeOverAndClick(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });
});
