import * as React from "react";
import { render, screen, act, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MotionConfig } from "motion/react";
import { describe, expect, it, vi } from "vitest";
import { ActionSwap, splitGraphemes, type ActionSwapItem } from "@/registry/motion/action-swap/component";
import { ExpandableControl } from "@/registry/motion/expandable-control/component";
import { ArrowCtaButton } from "@/registry/motion/arrow-cta-button/component";
import { MorphingTabs, type MorphingTabsItem } from "@/registry/motion/morphing-tabs/component";
import { BounceSidebar } from "@/registry/motion/bounce-sidebar/component";
import { SwipeableList, type SwipeableListItem } from "@/registry/motion/swipeable-list/component";
import { OverflowActions } from "@/registry/motion/overflow-actions/component";
import { CardDealer, type DealerCard } from "@/registry/motion/card-dealer/component";

const COPY: ActionSwapItem[] = [
  { id: "idle", label: "复制" },
  { id: "done", label: "已复制", announcement: "链接已复制" },
];

describe("ActionSwap 换态按钮", () => {
  it("按下前进到下一项并播报，到末尾回到第一项", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<ActionSwap items={COPY} onValueChange={onValueChange} />);
    const button = screen.getByRole("button");
    await user.click(button);
    expect(onValueChange).toHaveBeenLastCalledWith("done", COPY[1]);
    expect(screen.getByRole("status")).toHaveTextContent("链接已复制");
    await user.click(button);
    expect(onValueChange).toHaveBeenLastCalledWith("idle", COPY[0]);
  });

  it("受控时只回调；纯图标时读屏名称取文字", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<ActionSwap items={COPY} value="idle" onValueChange={onValueChange} size="icon" />);
    const button = screen.getByRole("button", { name: "复制" });
    await user.click(button);
    expect(onValueChange).toHaveBeenCalledWith("done", COPY[1]);
    expect(screen.getByRole("button", { name: "复制" })).toBeInTheDocument();
  });

  it("resetAfter 到时自动回到第一项，不播报", () => {
    vi.useFakeTimers();
    const onValueChange = vi.fn();
    render(<ActionSwap items={COPY} defaultValue="done" resetAfter={1000} onValueChange={onValueChange} />);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(onValueChange).toHaveBeenCalledWith("idle", COPY[0]);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    vi.useRealTimers();
  });

  it("逐字切分不拆开表情", () => {
    expect(splitGraphemes("好👍🏽")).toEqual(["好", "👍🏽"]);
  });
});

describe("ExpandableControl 展开控件", () => {
  it("按钮形态读屏名称固定，点外面和 Escape 收起", async () => {
    const user = userEvent.setup();
    render(
      <div>
        <ExpandableControl icon={<span>铃</span>} label="通知" />
        <p>外面</p>
      </div>
    );
    const button = screen.getByRole("button", { name: "通知" });
    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{Escape}");
    expect(button).toHaveAttribute("aria-expanded", "false");
    await user.click(button);
    await user.click(screen.getByText("外面"));
    expect(button).toHaveAttribute("aria-expanded", "false");
  });

  it("标签形态收起时尾部操作不可用，执行后收起并把焦点还给标签", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(
      <MotionConfig reducedMotion="always">
        <ExpandableControl variant="chip" label="动效" actionIcon={<span>×</span>} actionLabel="移除动效" actionAnnouncement="已移除动效" onAction={onAction} />
      </MotionConfig>
    );
    const chip = screen.getByRole("button", { name: "动效" });
    expect(screen.getByRole("button", { name: "移除动效", hidden: true })).toBeDisabled();
    await user.click(chip);
    expect(chip).toHaveAttribute("aria-expanded", "true");
    await user.tab();
    expect(screen.getByRole("button", { name: "移除动效" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onAction).toHaveBeenCalledTimes(1);
    expect(chip).toHaveFocus();
    expect(chip).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("status")).toHaveTextContent("已移除动效");
  });
});

describe("ArrowCtaButton 箭头引导按钮", () => {
  it("默认是按钮，读屏名称是文字；可渲染成链接", () => {
    const { rerender } = render(<ArrowCtaButton>预约演示</ArrowCtaButton>);
    expect(screen.getByRole("button", { name: "预约演示" })).toHaveAttribute("type", "button");
    rerender(<ArrowCtaButton render={<a href="/docs" />}>看文档</ArrowCtaButton>);
    expect(screen.getByRole("link", { name: "看文档" })).toHaveAttribute("href", "/docs");
  });
});

const TABS: MorphingTabsItem[] = [
  { id: "a", label: "甲", content: <p>甲的内容</p> },
  { id: "b", label: "乙", content: <p>乙的内容</p> },
  { id: "c", label: "丙", content: <p>丙的内容</p> },
];

function ClosableTabs({ onOrderChange }: { onOrderChange?: (ids: string[]) => void }) {
  const [items, setItems] = React.useState(TABS);
  return <MorphingTabs items={items} onOrderChange={onOrderChange} onClose={(id) => setItems((list) => list.filter((item) => item.id !== id))} />;
}

describe("MorphingTabs 连体标签页", () => {
  it("方向键切换并首尾相接，只有选中的在 Tab 顺序里", async () => {
    const user = userEvent.setup();
    render(
      <MotionConfig reducedMotion="always">
        <MorphingTabs items={TABS} />
      </MotionConfig>
    );
    const first = screen.getByRole("tab", { name: "甲" });
    expect(first).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "乙" })).toHaveAttribute("tabindex", "-1");
    first.focus();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "丙" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "丙" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("丙的内容");
  });

  it("Alt 加方向键挪动，报一次新顺序并播报位置", async () => {
    const user = userEvent.setup();
    const onOrderChange = vi.fn();
    render(
      <MotionConfig reducedMotion="always">
        <ClosableTabs onOrderChange={onOrderChange} />
      </MotionConfig>
    );
    screen.getByRole("tab", { name: "甲" }).focus();
    await user.keyboard("{Alt>}{ArrowRight}{/Alt}");
    expect(onOrderChange).toHaveBeenCalledTimes(1);
    expect(onOrderChange).toHaveBeenCalledWith(["b", "a", "c"]);
    expect(screen.getByRole("status")).toHaveTextContent("甲已移到第 2 位，共 3 个");
    expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual(["乙", "甲", "丙"]);
    expect(screen.getByRole("tab", { name: "甲" })).toHaveFocus();
  });

  it("Delete 关闭选中的标签，选中和焦点顺延到下一个", async () => {
    const user = userEvent.setup();
    render(
      <MotionConfig reducedMotion="always">
        <ClosableTabs />
      </MotionConfig>
    );
    screen.getByRole("tab", { name: "甲" }).focus();
    await user.keyboard("{Delete}");
    expect(screen.queryByRole("tab", { name: "甲" })).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "乙" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "乙" })).toHaveFocus();
    expect(screen.getByRole("button", { name: "关闭丙", hidden: true })).toBeInTheDocument();
  });
});

describe("BounceSidebar 弹跳导航", () => {
  const SECTIONS = [
    { id: "a", label: "概览" },
    { id: "b", label: "组件", href: "#b" },
    { id: "c", label: "模板", disabled: true },
    { id: "d", label: "记录" },
  ];

  it("当前项 aria-current，方向键只移焦点不切换，跳过禁用项", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<BounceSidebar items={SECTIONS} onValueChange={onValueChange} />);
    expect(screen.getByRole("navigation", { name: "分区导航" })).toBeInTheDocument();
    const first = screen.getByRole("button", { name: "概览" });
    expect(first).toHaveAttribute("aria-current", "page");
    first.focus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("link", { name: "组件" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("button", { name: "记录" })).toHaveFocus();
    expect(onValueChange).not.toHaveBeenCalled();
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("d");
    expect(screen.getByRole("button", { name: "记录" })).toHaveAttribute("aria-current", "page");
  });

  it("renderLink 接管链接元素", () => {
    render(<BounceSidebar items={SECTIONS} renderLink={(props) => <a data-custom="yes" {...props} />} />);
    expect(screen.getByRole("link", { name: "组件" })).toHaveAttribute("data-custom", "yes");
  });
});

const ROWS: SwipeableListItem[] = [
  {
    id: "r1",
    title: "沈砚秋",
    description: "议程更新",
    leftActions: [{ id: "read", label: "标为已读", icon: <span>✓</span> }],
    rightActions: [
      { id: "delete", label: "删除", icon: <span>×</span>, tone: "danger" },
      { id: "archive", label: "归档", icon: <span>▢</span> },
    ],
  },
  { id: "r2", title: "设计组", rightActions: [{ id: "archive", label: "归档", icon: <span>▢</span> }] },
];

describe("SwipeableList 滑动操作列表", () => {
  it("方向键像滑动一样打开对应一侧，播报操作数，Escape 收起并还回焦点", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <MotionConfig reducedMotion="always">
        <SwipeableList items={ROWS} onValueChange={onValueChange} />
      </MotionConfig>
    );
    const toggle = screen.getByRole("button", { name: "沈砚秋的操作" });
    expect(screen.queryByRole("button", { name: "删除" })).not.toBeInTheDocument();
    toggle.focus();
    await user.keyboard("{ArrowLeft}");
    expect(onValueChange).toHaveBeenLastCalledWith({ id: "r1", side: "right" });
    expect(screen.getByRole("button", { name: "删除" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("已显示 2 个操作");
    await user.tab();
    expect(screen.getByRole("button", { name: "删除" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(toggle).toHaveFocus();
  });

  it("按下操作回调带上行和一侧，默认随后收起", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    const onValueChange = vi.fn();
    render(
      <MotionConfig reducedMotion="always">
        <SwipeableList items={ROWS} defaultValue={{ id: "r1", side: "left" }} onAction={onAction} onValueChange={onValueChange} />
      </MotionConfig>
    );
    await user.click(screen.getByRole("button", { name: "标为已读" }));
    expect(onAction).toHaveBeenCalledWith(expect.objectContaining({ side: "left", item: ROWS[0], action: ROWS[0].leftActions?.[0] }));
    expect(onValueChange).toHaveBeenLastCalledWith(null);
  });
});

describe("SwipeableList 触屏", () => {
  it("竖向滑过页面不打开行，横向拖过阈值才打开", () => {
    const onValueChange = vi.fn();
    render(
      <MotionConfig reducedMotion="always">
        <SwipeableList items={ROWS} onValueChange={onValueChange} />
      </MotionConfig>
    );
    const card = screen.getByText("沈砚秋").closest("[style]") as HTMLElement;
    expect(card.style.touchAction).toBe("pan-y");

    fireEvent.pointerDown(card, { pointerId: 1, button: 0, clientX: 100, clientY: 100, timeStamp: 0 });
    fireEvent.pointerMove(card, { pointerId: 1, clientX: 104, clientY: 160, timeStamp: 30 });
    fireEvent.pointerUp(card, { pointerId: 1, clientX: 104, clientY: 160, timeStamp: 60 });
    expect(onValueChange).not.toHaveBeenCalled();

    fireEvent.pointerDown(card, { pointerId: 2, button: 0, clientX: 200, clientY: 100, timeStamp: 100 });
    fireEvent.pointerMove(card, { pointerId: 2, clientX: 190, clientY: 101, timeStamp: 120 });
    fireEvent.pointerMove(card, { pointerId: 2, clientX: 120, clientY: 102, timeStamp: 400 });
    fireEvent.pointerUp(card, { pointerId: 2, clientX: 120, clientY: 102, timeStamp: 420 });
    expect(onValueChange).toHaveBeenLastCalledWith({ id: "r1", side: "right" });
  });
});

describe("OverflowActions 更多操作栏", () => {
  it("开关切换名字和 aria-expanded，Escape 收起并还回焦点，操作回调", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(
      <MotionConfig reducedMotion="always">
        <OverflowActions
          primaryActions={[{ id: "edit", label: "编辑" }]}
          overflowActions={[{ id: "archive", label: "归档" }]}
          onAction={onAction}
          collapseOnAction
        />
      </MotionConfig>
    );
    const toggle = screen.getByRole("button", { name: "显示更多操作" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);
    expect(screen.getByRole("button", { name: "收起更多操作" })).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("button", { name: "归档" }));
    expect(onAction).toHaveBeenCalledWith(expect.objectContaining({ id: "archive" }));
    expect(screen.getByRole("button", { name: "显示更多操作" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "显示更多操作" }));
    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "显示更多操作" })).toHaveAttribute("aria-expanded", "false");
  });

  it("没有额外操作时不显示开关", () => {
    render(<OverflowActions primaryActions={[{ id: "edit", label: "编辑" }]} overflowActions={[]} />);
    expect(screen.queryByRole("button", { name: "显示更多操作" })).not.toBeInTheDocument();
  });
});

describe("CardDealer 发牌桌", () => {
  type Card = DealerCard;
  const START: Card[] = [
    { id: "a", zone: "deck", label: "甲" },
    { id: "b", zone: "hand", label: "乙" },
    { id: "c", zone: "hand", label: "丙" },
  ];

  function Table() {
    const [cards, setCards] = React.useState(START);
    return (
      <>
        <CardDealer
          cards={cards}
          renderFace={(card) => <span>{card.label}</span>}
          onCardSelect={(id) => setCards((list) => list.map((card) => (card.id === id ? { ...card, zone: "pile" } : card)))}
        />
        <button type="button" onClick={() => setCards((list) => list.map((card) => (card.id === "a" ? { ...card, zone: "hand" } : card)))}>
          发牌
        </button>
      </>
    );
  }

  it("手牌是按钮并按扇形顺序排，方向键移动焦点；发牌和出牌后播报", async () => {
    const user = userEvent.setup();
    render(
      <MotionConfig reducedMotion="always">
        <Table />
      </MotionConfig>
    );
    expect(screen.getByRole("region", { name: "牌桌" })).toBeInTheDocument();
    const hand = screen.getAllByRole("button").filter((button) => ["乙", "丙"].includes(button.getAttribute("aria-label") ?? ""));
    expect(hand.map((button) => button.getAttribute("aria-label"))).toEqual(["乙", "丙"]);
    hand[0]?.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "丙" })).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "发牌" }));
    expect(screen.getByRole("status")).toHaveTextContent("已发 1 张，手牌 3 张");
    expect(screen.getByRole("button", { name: "甲" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "乙" }));
    expect(screen.getByRole("status")).toHaveTextContent("已出 1 张，手牌 2 张");
    expect(screen.queryByRole("button", { name: "乙" })).not.toBeInTheDocument();
  });
});
