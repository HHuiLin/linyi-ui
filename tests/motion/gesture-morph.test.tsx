import { Profiler } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MotionConfig } from "motion/react";
import { describe, expect, it, vi } from "vitest";
import { BouncyAccordion } from "@/registry/motion/bouncy-accordion/component";
import { PullToRefresh } from "@/registry/motion/pull-to-refresh/component";
import { SortableStack } from "@/registry/motion/sortable-stack/component";
import { WheelPicker } from "@/registry/motion/wheel-picker/component";

const MONTHS = ["一月", "二月", "三月"];

const TASKS = [
  { id: "a", title: "甲" },
  { id: "b", title: "乙" },
  { id: "c", title: "丙" },
];

const ROWS = [
  { id: "a", title: "甲", description: "说明甲" },
  { id: "b", title: "乙", description: "说明乙" },
  { id: "c", title: "丙", description: "说明丙", disabled: true },
];

describe("WheelPicker 滚轮选择", () => {
  it("方向键改变当前行，禁用后不再改变", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <WheelPicker aria-label="月份" options={MONTHS} defaultValue="一月" onValueChange={onValueChange} />
    );
    const wheel = screen.getByRole("spinbutton", { name: "月份" });
    wheel.focus();
    await user.keyboard("{ArrowDown}");
    expect(onValueChange).toHaveBeenCalledWith("二月");
    expect(wheel).toHaveAttribute("aria-valuetext", "二月");

    onValueChange.mockClear();
    rerender(<WheelPicker aria-label="月份" options={MONTHS} defaultValue="一月" disabled onValueChange={onValueChange} />);
    fireEvent.keyDown(screen.getByRole("spinbutton", { name: "月份" }), { key: "ArrowDown" });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("受控时只回调，拖动未跨行时不更新", async () => {
    const onValueChange = vi.fn();
    const { unmount } = render(
      <WheelPicker aria-label="月份" options={MONTHS} value="一月" onValueChange={onValueChange} />
    );
    const wheel = screen.getByRole("spinbutton", { name: "月份" });
    wheel.focus();
    fireEvent.keyDown(wheel, { key: "ArrowDown" });
    expect(onValueChange).toHaveBeenCalledWith("二月");
    expect(wheel).toHaveAttribute("aria-valuetext", "一月");
    unmount();

    onValueChange.mockClear();
    render(<WheelPicker aria-label="月份" options={MONTHS} defaultValue="一月" onValueChange={onValueChange} />);
    const free = screen.getByRole("spinbutton", { name: "月份" });
    fireEvent.pointerDown(free, { pointerId: 1, pointerType: "mouse", button: 0, clientY: 100 });
    fireEvent.pointerMove(free, { pointerId: 1, pointerType: "mouse", clientY: 108 });
    fireEvent.pointerMove(free, { pointerId: 1, pointerType: "mouse", clientY: 112 });
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve());
    });
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("减弱动效时改成可点选的列表", async () => {
    const user = userEvent.setup();
    render(
      <MotionConfig reducedMotion="always">
        <WheelPicker aria-label="月份" options={MONTHS} defaultValue="一月" />
      </MotionConfig>
    );
    expect(screen.queryByRole("spinbutton")).not.toBeInTheDocument();
    await user.click(screen.getByRole("option", { name: "三月" }));
    expect(screen.getByRole("option", { name: "三月" })).toHaveAttribute("aria-selected", "true");
  });
});

describe("SortableStack 可排序列表", () => {
  it("方向键移动一行并可以撤销，禁用后手柄不可用", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <SortableStack label="顺序" defaultItems={TASKS} getItemLabel={(item) => item.title} renderItem={(item) => item.title} />
    );
    const first = screen.getByRole("button", { name: "调整甲的顺序" });
    first.focus();
    await user.keyboard("{ArrowDown}");
    const handles = screen.getAllByRole("button", { name: /调整/ });
    expect(handles[0]).toHaveAccessibleName("调整乙的顺序");
    expect(screen.getByRole("button", { name: "调整甲的顺序" })).toHaveFocus();
    expect(screen.getByText("甲已移到第 2 位，共 3 位。")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "撤销排序" }));
    expect(screen.getAllByRole("button", { name: /调整/ })[0]).toHaveAccessibleName("调整甲的顺序");

    rerender(
      <SortableStack label="顺序" defaultItems={TASKS} disabled getItemLabel={(item) => item.title} renderItem={(item) => item.title} />
    );
    expect(screen.getByRole("button", { name: "调整甲的顺序" })).toBeDisabled();
  });

  it("受控时只把新顺序交给外部", async () => {
    const user = userEvent.setup();
    const onItemsChange = vi.fn();
    render(
      <SortableStack
        label="顺序"
        items={TASKS}
        onItemsChange={onItemsChange}
        getItemLabel={(item) => item.title}
        renderItem={(item) => item.title}
      />
    );
    screen.getByRole("button", { name: "调整甲的顺序" }).focus();
    await user.keyboard("{ArrowDown}");
    expect(onItemsChange).toHaveBeenCalledWith([TASKS[1], TASKS[0], TASKS[2]]);
    expect(screen.getAllByRole("button", { name: /调整/ })[0]).toHaveAccessibleName("调整甲的顺序");
  });
});

describe("PullToRefresh 下拉刷新", () => {
  it("刷新按钮会触发加载，禁用后不再触发", async () => {
    const user = userEvent.setup();
    const onRefresh = vi.fn();
    const { rerender } = render(
      <PullToRefresh ariaLabel="列表" onRefresh={onRefresh}>
        <p>内容</p>
      </PullToRefresh>
    );
    await user.click(screen.getByRole("button", { name: "刷新" }));
    expect(onRefresh).toHaveBeenCalledTimes(1);

    rerender(
      <PullToRefresh ariaLabel="列表" disabled onRefresh={onRefresh}>
        <p>内容</p>
      </PullToRefresh>
    );
    expect(screen.getByRole("button", { name: "刷新" })).toBeDisabled();
  });

  it("下拉未跨过阈值时只切换一次状态", () => {
    let commits = 0;
    render(
      <Profiler id="pull" onRender={() => { commits += 1; }}>
        <PullToRefresh ariaLabel="列表" threshold={76} onRefresh={() => {}}>
          <p>内容</p>
        </PullToRefresh>
      </Profiler>
    );
    const region = screen.getByRole("region", { name: "列表" });
    const baseline = commits;
    fireEvent.pointerDown(region, { pointerId: 1, pointerType: "mouse", button: 0, clientX: 0, clientY: 0 });
    fireEvent.pointerMove(region, { pointerId: 1, pointerType: "mouse", clientX: 0, clientY: 30 });
    fireEvent.pointerMove(region, { pointerId: 1, pointerType: "mouse", clientX: 0, clientY: 40 });
    fireEvent.pointerMove(region, { pointerId: 1, pointerType: "mouse", clientX: 0, clientY: 50 });
    expect(commits).toBe(baseline + 1);
    expect(screen.getAllByText("下拉即可刷新").length).toBeGreaterThan(0);
  });

  it("外部刷新时区域标记为进行中", () => {
    render(
      <PullToRefresh ariaLabel="列表" refreshing onRefresh={() => {}}>
        <p>内容</p>
      </PullToRefresh>
    );
    expect(screen.getByRole("region", { name: "列表" })).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("button", { name: "正在刷新" })).toBeDisabled();
  });
});

describe("BouncyAccordion 弹性折叠", () => {
  it("一次只展开一行，再点一次可以收起", async () => {
    const user = userEvent.setup();
    render(<BouncyAccordion items={ROWS} defaultValue="a" />);
    expect(screen.getByRole("button", { name: "甲" })).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("button", { name: "乙" }));
    expect(screen.getByRole("button", { name: "乙" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "甲" })).toHaveAttribute("aria-expanded", "false");
    await user.click(screen.getByRole("button", { name: "乙" }));
    expect(screen.getByRole("button", { name: "乙" })).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("button", { name: "丙" })).toBeDisabled();
  });

  it("方向键在行之间移动焦点", async () => {
    const user = userEvent.setup();
    render(<BouncyAccordion items={ROWS} defaultValue={null} />);
    screen.getByRole("button", { name: "甲" }).focus();
    await user.keyboard("{End}");
    expect(screen.getByRole("button", { name: "乙" })).toHaveFocus();
    await user.keyboard("{Home}");
    expect(screen.getByRole("button", { name: "甲" })).toHaveFocus();
  });

  it("不可收起和受控时保持外部决定的展开行", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(<BouncyAccordion items={ROWS} defaultValue="a" collapsible={false} />);
    await user.click(screen.getByRole("button", { name: "甲" }));
    expect(screen.getByRole("button", { name: "甲" })).toHaveAttribute("aria-expanded", "true");

    rerender(<BouncyAccordion items={ROWS} value="a" onValueChange={onValueChange} />);
    await user.click(screen.getByRole("button", { name: "乙" }));
    expect(onValueChange).toHaveBeenCalledWith("b");
    expect(screen.getByRole("button", { name: "甲" })).toHaveAttribute("aria-expanded", "true");
  });
});
