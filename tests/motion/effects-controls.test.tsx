import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SpotlightCard } from "@/registry/motion/spotlight-card/component";
import { BorderBeam } from "@/registry/motion/border-beam/component";
import { MagneticButton } from "@/registry/motion/magnetic-button/component";
import { DeviceMockup } from "@/registry/motion/device-mockup/component";
import { AnimatedList, useAnimatedListStepper } from "@/registry/motion/animated-list/component";
import { BloomMenu } from "@/registry/motion/bloom-menu/component";
import { KanbanBoard, applyKanbanMove, type KanbanColumn } from "@/registry/motion/kanban-board/component";
import { FunnelChart } from "@/registry/motion/funnel-chart/component";

describe("SpotlightCard 边界追光卡片", () => {
  it("指针移动只写 CSS 变量，不重渲染；触屏忽略", () => {
    let renders = 0;
    function Probe() {
      renders += 1;
      return (
        <SpotlightCard data-testid="card">
          <span>内容</span>
        </SpotlightCard>
      );
    }
    render(<Probe />);
    const card = screen.getByTestId("card");
    const before = renders;
    fireEvent.pointerMove(card, { clientX: 40, clientY: 20, pointerType: "mouse" });
    expect(card.style.getPropertyValue("--mx")).toBe("40px");
    expect(card.dataset.spotlight).toBe("on");
    fireEvent.pointerMove(card, { clientX: 90, clientY: 90, pointerType: "touch" });
    expect(card.style.getPropertyValue("--mx")).toBe("40px");
    fireEvent.pointerLeave(card);
    expect(card.dataset.spotlight).toBe("off");
    expect(renders).toBe(before);
  });
});

describe("BorderBeam 边框流光轨", () => {
  it("对读屏隐藏，时长与延迟写入变量", () => {
    const { container } = render(<BorderBeam duration={4} delay={1} />);
    const root = container.firstElementChild as HTMLElement;
    expect(root).toHaveAttribute("aria-hidden", "true");
    const beam = root.querySelector(".linyi-border-beam") as HTMLElement;
    expect(beam.style.getPropertyValue("--beam-duration")).toBe("4s");
    expect(beam.style.getPropertyValue("--beam-delay")).toBe("-1s");
  });
});

describe("MagneticButton 磁吸交互容器", () => {
  it("点击透传给内部按钮", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <MagneticButton>
        <button type="button" onClick={onClick}>
          开始使用
        </button>
      </MagneticButton>
    );
    await user.click(screen.getByRole("button", { name: "开始使用" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("DeviceMockup 设备展示样机", () => {
  it("按外框类型输出带名称的 figure，浏览器显示地址", () => {
    render(
      <>
        <DeviceMockup url="linyiui.cn/docs">页面</DeviceMockup>
        <DeviceMockup variant="mobile" label="手机端">屏幕</DeviceMockup>
      </>
    );
    expect(screen.getByRole("figure", { name: "浏览器窗口预览" })).toBeInTheDocument();
    expect(screen.getByText("linyiui.cn/docs")).toBeInTheDocument();
    expect(screen.getByRole("figure", { name: "手机端" })).toHaveTextContent("屏幕");
  });
});

describe("AnimatedList 动态事件队列", () => {
  it("受控渲染、限制条数，步进钩子按间隔压入并可清空", () => {
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
    function Probe() {
      const { items, clear } = useAnimatedListStepper(["甲", "乙", "丙"], { interval: 1000, maxItems: 2 });
      return (
        <>
          <button type="button" onClick={clear}>
            清空
          </button>
          <AnimatedList aria-label="动态" items={items} getKey={(i) => i.key} renderItem={(i) => <span>{i.item}</span>} />
        </>
      );
    }
    render(<Probe />);
    const list = screen.getByRole("list", { name: "动态" });
    expect(list).toHaveAttribute("aria-live", "polite");
    act(() => vi.advanceTimersByTime(1000));
    expect(within(list).getByText("甲")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(2000));
    // jsdom 中退出条目会留到动画结束，这里只检查最新两条的先后顺序
    const texts = within(list).getAllByRole("listitem").map((li) => li.textContent);
    expect(texts.indexOf("丙")).toBeGreaterThanOrEqual(0);
    expect(texts.indexOf("丙")).toBeLessThan(texts.indexOf("乙"));
    vi.useRealTimers();
  });

  it("maxVisible 截断", () => {
    render(
      <AnimatedList aria-label="队列" items={["a", "b", "c"]} getKey={(i) => i} renderItem={(i) => i} maxVisible={2} />
    );
    expect(within(screen.getByRole("list", { name: "队列" })).getAllByRole("listitem")).toHaveLength(2);
  });
});

describe("BloomMenu 花瓣展开菜单", () => {
  const items = [
    { id: "a", label: "相册", icon: <span>A</span> },
    { id: "b", label: "拍照", icon: <span>B</span> },
    { id: "c", label: "文件", icon: <span>C</span> },
  ];

  it("键盘展开后焦点进入花瓣，方向键移动，Esc 收起并还焦点", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<BloomMenu label="添加附件" items={items.map((i) => (i.id === "b" ? { ...i, onSelect } : i))} />);
    const trigger = screen.getByRole("button", { name: "添加附件" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    trigger.focus();
    await user.keyboard("{Enter}");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menuitem", { name: "相册" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("menuitem", { name: "拍照" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();
  });

  it("收起时花瓣不可聚焦", () => {
    render(<BloomMenu label="添加附件" items={items} />);
    expect(screen.getByRole("menu", { hidden: true })).toHaveAttribute("inert");
  });
});

describe("KanbanBoard 拖拽任务看板", () => {
  type Task = { id: string; title: string };
  const cols: KanbanColumn<Task>[] = [
    { id: "todo", title: "待处理", cards: [{ id: "1", title: "甲任务" }, { id: "2", title: "乙任务" }] },
    { id: "done", title: "已完成", cards: [] },
  ];

  it("applyKanbanMove 不改原数组", () => {
    const next = applyKanbanMove(cols, { cardId: "1", fromColumnId: "todo", toColumnId: "done", toIndex: 0 }, (t) => t.id);
    expect(next[1].cards.map((c) => c.id)).toEqual(["1"]);
    expect(cols[0].cards).toHaveLength(2);
  });

  it("按钮与 Alt+方向键移动卡片并播报", async () => {
    const user = userEvent.setup();
    const onMove = vi.fn();
    render(
      <KanbanBoard
        defaultColumns={cols}
        onMove={onMove}
        getCardId={(t) => t.id}
        getCardLabel={(t) => t.title}
        renderCard={(t) => <span>{t.title}</span>}
      />
    );
    await user.click(screen.getAllByRole("button", { name: "移到已完成" })[0]);
    expect(onMove).toHaveBeenLastCalledWith(
      { cardId: "1", fromColumnId: "todo", toColumnId: "done", toIndex: 0 },
      expect.any(Array)
    );
    expect(screen.getByRole("status")).toHaveTextContent("「甲任务」已移到「已完成」第 1 位");
    const card = screen.getByRole("listitem", { name: /乙任务/ });
    card.focus();
    await user.keyboard("{Alt>}{ArrowRight}{/Alt}");
    expect(onMove).toHaveBeenLastCalledWith(
      { cardId: "2", fromColumnId: "todo", toColumnId: "done", toIndex: 1 },
      expect.any(Array)
    );
    expect(screen.getByRole("listitem", { name: /乙任务/ })).toHaveFocus();
    expect(within(screen.getByRole("region", { name: "已完成" })).getAllByRole("listitem")).toHaveLength(2);
  });
});

describe("FunnelChart 交互转化漏斗图", () => {
  it("聚焦步骤时显示较上一步与累计转化率", async () => {
    const user = userEvent.setup();
    const onActiveChange = vi.fn();
    render(
      <FunnelChart
        title="转化"
        onActiveChange={onActiveChange}
        steps={[
          { label: "访问", value: 1000 },
          { label: "注册", value: 400 },
          { label: "付费", value: 100 },
        ]}
      />
    );
    const step = screen.getByRole("button", { name: "注册：400，较上一步 40%，累计 40%" });
    await user.tab();
    await user.tab();
    expect(step).toHaveFocus();
    expect(onActiveChange).toHaveBeenLastCalledWith(1);
    expect(step).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /付费：100，较上一步 25%，累计 10%/ })).toBeInTheDocument();
  });
});
