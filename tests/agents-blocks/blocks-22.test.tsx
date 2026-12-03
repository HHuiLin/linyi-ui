import * as React from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MotionConfig } from "motion/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MorphingSearch, type MorphingSearchItem } from "@/registry/blocks/morphing-search/component";
import { CardFolder } from "@/registry/blocks/card-folder/component";
import { FeedbackWidget } from "@/registry/blocks/feedback-widget/component";
import { InfiniteMasonry } from "@/registry/blocks/infinite-masonry/component";
import { AvailabilityScheduler, defaultWeek } from "@/registry/blocks/availability-scheduler/component";
import { playSound } from "@/lib/sound";

vi.mock("@/lib/sound", () => ({ playSound: vi.fn() }));

/** 关闭和换字要等离场动画走完；jsdom 里共享布局的离场不结束，用减弱动效走淡出分支 */
const calm = (ui: React.ReactElement) => <MotionConfig reducedMotion="always">{ui}</MotionConfig>;

afterEach(() => {
  vi.mocked(playSound).mockClear();
  vi.useRealTimers();
});

const ITEMS: MorphingSearchItem[] = [
  { id: "a", title: "设计令牌", description: "文档 · 颜色与动效", group: "文档", keywords: ["主题"] },
  { id: "b", title: "安装指南", description: "文档 · 第一步", group: "文档" },
  { id: "c", title: "成员与权限", description: "设置 · 角色", group: "设置", keywords: ["团队"] },
];

describe("MorphingSearch 形变搜索", () => {
  it("按快捷键打开，结果分组，Esc 先清空再关闭并还焦点", async () => {
    const user = userEvent.setup();
    render(calm(<MorphingSearch items={ITEMS} recent={["令牌"]} placeholder="搜索文档" />));
    const trigger = screen.getByRole("button", { name: /搜索文档/ });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.keyboard("/");
    const dialog = await screen.findByRole("dialog");
    const input = within(dialog).getByRole("combobox");
    await waitFor(() => expect(input).toHaveFocus());
    expect(within(dialog).getByRole("group", { name: "最近搜索" })).toBeInTheDocument();
    expect(within(dialog).getByRole("group", { name: "设置" })).toBeInTheDocument();

    await user.type(input, "团队");
    await waitFor(() => expect(within(dialog).queryByRole("group", { name: "文档" })).not.toBeInTheDocument());
    expect(within(dialog).getByRole("option", { name: /成员与权限/ })).toHaveAttribute("aria-selected", "true");

    await user.keyboard("{Escape}");
    expect(input).toHaveValue("");
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it("在其他输入框里按快捷键不打开；上下键移动，回车选中并收起", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      calm(
        <>
          <input aria-label="别的输入框" />
          <MorphingSearch items={ITEMS} onSelect={onSelect} />
        </>
      )
    );
    await user.click(screen.getByLabelText("别的输入框"));
    await user.keyboard("/");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /搜索/ }));
    const input = await screen.findByRole("combobox");
    await waitFor(() => expect(input).toHaveFocus());
    await user.keyboard("{ArrowDown}");
    expect(input.getAttribute("aria-activedescendant")).toBeTruthy();
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "b" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});

describe("CardFolder 卡套", () => {
  it("读屏名称带卡名、尾号和有效期；收在袋里时卡面隐藏", async () => {
    const user = userEvent.setup();
    render(<CardFolder title="出行卡" cardNumber="6200 1234 5678 4242" expiry="08/29" cvv="317" />);
    const pocket = screen.getByRole("button", { name: "抽出 出行卡，尾号 4242，有效期至 08/29" });
    expect(pocket).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("尾号 4242").closest("[aria-hidden]")).toHaveAttribute("aria-hidden", "true");

    await user.click(pocket);
    expect(screen.getByRole("button", { name: /收回 出行卡/ })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("尾号 4242").closest("[aria-hidden='true']")).toBeNull();
  });

  it("显示卡号后才出现复制按钮，并播报", async () => {
    const user = userEvent.setup();
    render(<CardFolder title="出行卡" cardNumber="6200123456784242" expiry="08/29" cvv="317" onAction={() => {}} />);
    expect(screen.queryByRole("button", { name: "复制卡号" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "出行卡的更多操作" })).toBeInTheDocument();

    const eye = screen.getByRole("button", { name: "显示卡号" });
    await user.click(eye);
    expect(screen.getByRole("button", { name: "隐藏卡号" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("卡号 6200 1234 5678 4242")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "复制卡号" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("卡号已显示");
  });

  it("没传 onAction 时不出现更多按钮；禁用时按不开", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<CardFolder title="出行卡" cardNumber="4242" expiry="08/29" cvv="317" disabled onOpenChange={onOpenChange} />);
    expect(screen.queryByRole("button", { name: /更多操作/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /抽出 出行卡/ }));
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});

describe("FeedbackWidget 反馈浮窗", () => {
  it("打开后焦点进输入框，空内容不能发送", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<FeedbackWidget contained onSubmit={onSubmit} />);
    await user.click(screen.getByRole("button", { name: "帮我们做得更好" }));
    const dialog = await screen.findByRole("dialog", { name: "帮我们做得更好" });
    const box = within(dialog).getByRole("textbox");
    await waitFor(() => expect(box).toHaveFocus());

    const send = within(dialog).getByRole("button", { name: "发送" });
    expect(send).toHaveAttribute("aria-disabled", "true");
    await user.click(send);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("发送成功：带心情回调、放提示音、自动收起", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(calm(<FeedbackWidget contained onSubmit={onSubmit} />));
    await user.click(screen.getByRole("button", { name: "帮我们做得更好" }));
    await user.click(await screen.findByRole("radio", { name: "挺好" }));
    await user.type(screen.getByRole("textbox"), "  搜索很好用  ");
    await user.click(screen.getByRole("button", { name: "发送" }));

    expect(onSubmit).toHaveBeenCalledWith({ message: "搜索很好用", mood: "good" });
    expect(await screen.findByText("已收到，谢谢")).toBeInTheDocument();
    expect(playSound).toHaveBeenCalledWith("success");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument(), { timeout: 2500 });
  });

  it("发送失败保留内容并给重试；Esc 关闭后焦点回按钮", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockRejectedValue(new Error("断网"));
    render(calm(<FeedbackWidget contained onSubmit={onSubmit} showMood={false} />));
    await user.click(screen.getByRole("button", { name: "帮我们做得更好" }));
    const box = await screen.findByRole("textbox");
    await user.type(box, "有个按钮点不动");
    await user.keyboard("{Meta>}{Enter}{/Meta}");

    expect(await screen.findByRole("alert")).toHaveTextContent("内容已保留");
    expect(box).toHaveValue("有个按钮点不动");
    expect(await screen.findByRole("button", { name: "重试" })).toBeInTheDocument();
    // 发送中输入框只读不禁用，失败后焦点还在输入框里
    expect(box).toHaveFocus();

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: "帮我们做得更好" })).toHaveFocus();
  });
});

describe("InfiniteMasonry 无限瀑布流", () => {
  const items = Array.from({ length: 6 }, (_, i) => ({ id: i, title: `第 ${i + 1} 张` }));

  it("渲染为带名称的流，卡片带位置；没有更多时显示结束态", () => {
    render(
      <InfiniteMasonry
        items={items}
        getItemKey={(item) => item.id}
        renderItem={(item) => <p>{item.title}</p>}
        onLoadMore={() => {}}
        hasMore={false}
        estimateSize={() => 80}
        ariaLabel="图库"
      />
    );
    const feed = screen.getByRole("feed", { name: "图库" });
    const first = within(feed).getAllByRole("article")[0];
    expect(first).toHaveAttribute("aria-posinset", "1");
    expect(first).toHaveAttribute("aria-setsize", "6");
    expect(screen.getByText("已经到底了，共 6 张")).toBeInTheDocument();
  });

  it("接近末尾时加载下一页，加载中忙碌并播报", async () => {
    const onLoadMore = vi.fn();
    const { rerender } = render(
      <InfiniteMasonry
        items={items}
        getItemKey={(item) => item.id}
        renderItem={(item) => <p>{item.title}</p>}
        onLoadMore={onLoadMore}
        hasMore
        estimateSize={() => 80}
      />
    );
    await waitFor(() => expect(onLoadMore).toHaveBeenCalledTimes(1));

    rerender(
      <InfiniteMasonry
        items={items}
        getItemKey={(item) => item.id}
        renderItem={(item) => <p>{item.title}</p>}
        onLoadMore={onLoadMore}
        hasMore
        loading
        estimateSize={() => 80}
      />
    );
    expect(screen.getByRole("feed")).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("status")).toHaveTextContent("正在加载更多");
    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  it("出错时暂停加载并给重试", async () => {
    const user = userEvent.setup();
    const onLoadMore = vi.fn();
    const onRetry = vi.fn();
    render(
      <InfiniteMasonry
        items={items}
        getItemKey={(item) => item.id}
        renderItem={(item) => <p>{item.title}</p>}
        onLoadMore={onLoadMore}
        hasMore
        error="这一页没加载出来"
        onRetry={onRetry}
      />
    );
    expect(screen.getByRole("alert")).toHaveTextContent("这一页没加载出来");
    expect(onLoadMore).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalled();
  });
});

describe("AvailabilityScheduler 每周可约时段", () => {
  it("默认周一到周五开、周末关，合计 40 小时", () => {
    render(<AvailabilityScheduler />);
    expect(screen.getByRole("switch", { name: "周一可约" })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("switch", { name: "周六可约" })).toHaveAttribute("aria-checked", "false");
    expect(screen.getAllByText("不可约")).toHaveLength(2);
    expect(screen.getByText("40", { selector: ".sr-only" })).toBeInTheDocument();
  });

  it("添加和删除时间段，回调整周的值", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<AvailabilityScheduler onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: "给周一添加时间段" }));
    const week = onChange.mock.calls.at(-1)![0];
    expect(week.mon.ranges).toEqual([
      { start: "09:00", end: "17:00" },
      { start: "18:00", end: "19:00" },
    ]);
    await user.click(screen.getByRole("button", { name: "删除周一 18:00 至 19:00" }));
    expect(onChange.mock.calls.at(-1)![0].mon.ranges).toHaveLength(1);
  });

  it("时间下拉只给合法值，改开始时间晚于结束时结束跟着挪", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<AvailabilityScheduler onChange={onChange} step={60} />);
    await user.click(screen.getByRole("button", { name: "周二第 1 段开始，09:00" }));
    const list = await screen.findByRole("listbox", { name: "周二第 1 段开始" });
    await user.click(within(list).getByRole("option", { name: "18:00" }));
    expect(onChange.mock.calls.at(-1)![0].tue.ranges[0]).toEqual({ start: "18:00", end: "19:00" });
    expect(screen.getByRole("button", { name: "周二第 1 段开始，18:00" })).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "周二第 1 段结束，19:00" }));
    const endList = await screen.findByRole("listbox", { name: "周二第 1 段结束" });
    expect(within(endList).queryByRole("option", { name: "18:00" })).not.toBeInTheDocument();
    expect(within(endList).getByRole("option", { name: "19:00" })).toBeInTheDocument();
  });

  it("关掉一天显示不可约；复制到其他天并播报", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const start = defaultWeek();
    start.mon.ranges = [{ start: "08:00", end: "12:00" }];
    render(<AvailabilityScheduler defaultValue={start} onChange={onChange} />);

    await user.click(screen.getByRole("switch", { name: "周三可约" }));
    expect(onChange.mock.calls.at(-1)![0].wed.enabled).toBe(false);

    await user.click(screen.getByRole("button", { name: "把周一的时间复制到其他天" }));
    const menu = await screen.findByRole("group", { name: "复制周一的时间到" });
    await user.click(within(menu).getByRole("checkbox", { name: "周六" }));
    await user.click(within(menu).getByRole("button", { name: "应用" }));
    const week = onChange.mock.calls.at(-1)![0];
    expect(week.sat).toEqual({ enabled: true, ranges: [{ start: "08:00", end: "12:00" }] });
    expect(screen.getByRole("status")).toHaveTextContent("已复制到周六");
  });

  it("两段重叠时标红，改好之前不回调", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const start = defaultWeek();
    start.mon.ranges = [
      { start: "09:00", end: "12:00" },
      { start: "13:00", end: "15:00" },
    ];
    render(<AvailabilityScheduler defaultValue={start} onChange={onChange} step={60} />);
    await user.click(screen.getByRole("button", { name: "周一第 2 段开始，13:00" }));
    await user.click(within(await screen.findByRole("listbox")).getByRole("option", { name: "11:00" }));
    expect(screen.getByRole("alert")).toHaveTextContent("有时间段重叠");
    expect(onChange).not.toHaveBeenCalled();
  });
});

