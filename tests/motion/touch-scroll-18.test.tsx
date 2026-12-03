import * as React from "react";
import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { MotionConfig } from "motion/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { playSound } from "@/lib/sound";
import { LONG_PRESS_MS, useDragGate } from "@/lib/touch";
import { PreviewFit } from "@/components/ui/preview-fit";
import { BeforeAfterSlider } from "@/registry/motion/before-after-slider/component";
import { CylinderCarousel } from "@/registry/motion/cylinder-carousel/component";
import { PullToRefresh } from "@/registry/motion/pull-to-refresh/component";
import { SoundPad } from "@/registry/motion/sound-pad/component";
import { WheelPicker } from "@/registry/motion/wheel-picker/component";
import { SortableStack } from "@/registry/motion/sortable-stack/component";
import { ColorPickerPanel } from "@/registry/ui/color-picker/component";
import { JadeTranslucencyPad } from "@/registry/oriental/jade-translucency-pad/component";
import { RubbingReveal } from "@/registry/oriental/rubbing-reveal/component";
import { WorkflowNodeCanvas } from "@/registry/blocks/workflow-node-canvas/component";

vi.mock("@/lib/sound", () => ({ playSound: vi.fn() }));

/*
 * 阶段 18：手指竖着滑过组件，只滚页面，不触发组件。
 * 触屏指针统一带 pointerType "touch"。
 */

const touch = (id: number, x: number, y: number) => ({ pointerId: id, pointerType: "touch", button: 0, clientX: x, clientY: y });

/** 竖着滑过：按下、往下移 60px、松开 */
function swipeDown(el: Element, id = 1, x = 100, y = 100) {
  fireEvent.pointerDown(el, touch(id, x, y));
  fireEvent.pointerMove(el, touch(id, x + 2, y + 12));
  fireEvent.pointerMove(el, touch(id, x + 3, y + 60));
  fireEvent.pointerUp(el, touch(id, x + 3, y + 60));
}

afterEach(() => {
  vi.useRealTimers();
});

describe("useDragGate 手势闸门", () => {
  function setup(mode: "hold" | "x") {
    const el = document.createElement("div");
    const ref = { current: el };
    return renderHook(() => useDragGate(ref, mode)).result;
  }

  it("长按模式：没到时间就移动，算滑页面；按住不动到时间才起手", () => {
    vi.useFakeTimers();
    const gate = setup("hold");
    const onStart = vi.fn();
    gate.current.down(touch(1, 0, 0), onStart);
    expect(gate.current.move(touch(1, 0, 20))).toBe(false);
    act(() => vi.advanceTimersByTime(LONG_PRESS_MS + 50));
    expect(onStart).not.toHaveBeenCalled();
    expect(gate.current.up(touch(1, 0, 20))).toEqual({ tap: false, dragged: false });

    gate.current.down(touch(2, 0, 0), onStart);
    act(() => vi.advanceTimersByTime(LONG_PRESS_MS));
    expect(onStart).toHaveBeenCalledTimes(1);
    expect(gate.current.move(touch(2, 0, 40))).toBe(true);
    expect(gate.current.up(touch(2, 0, 40))).toEqual({ tap: false, dragged: true });
  });

  it("横向模式：竖着滑交给页面，横着移够 5px 才起手；原地松开算点按", () => {
    const gate = setup("x");
    const onStart = vi.fn();
    gate.current.down(touch(1, 0, 0), onStart);
    expect(gate.current.move(touch(1, 2, 30))).toBe(false);
    expect(gate.current.move(touch(1, 40, 30))).toBe(false);
    expect(onStart).not.toHaveBeenCalled();

    gate.current.down(touch(2, 0, 0), onStart);
    expect(gate.current.move(touch(2, 3, 1))).toBe(false);
    expect(gate.current.move(touch(2, 12, 2))).toBe(true);
    expect(onStart).toHaveBeenCalledWith(expect.objectContaining({ clientX: 0, clientY: 0 }));

    gate.current.down(touch(3, 0, 0), onStart);
    expect(gate.current.up(touch(3, 3, 2))).toEqual({ tap: true, dragged: false });
  });

  it("鼠标按下立刻起手", () => {
    const gate = setup("hold");
    const onStart = vi.fn();
    expect(gate.current.down({ pointerId: 1, pointerType: "mouse", clientX: 0, clientY: 0 }, onStart)).toBe(true);
    expect(onStart).toHaveBeenCalledTimes(1);
  });
});

describe("横向拖的组件竖着滑过不触发", () => {
  it("对比滑块：竖滑不动分割线，横拖才动", () => {
    const onPositionChange = vi.fn();
    const { container } = render(
      <BeforeAfterSlider before={<div />} after={<div />} onPositionChange={onPositionChange} />
    );
    const frame = container.firstElementChild as HTMLElement;
    expect(frame.className).toContain("touch-pan-y");
    swipeDown(frame);
    expect(onPositionChange).not.toHaveBeenCalled();
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuenow", "52");

    fireEvent.pointerDown(frame, touch(2, 100, 100));
    fireEvent.pointerMove(frame, touch(2, 140, 102));
    fireEvent.pointerUp(frame, touch(2, 140, 102));
    expect(onPositionChange).toHaveBeenCalledTimes(1);
  });

  it("玉石透光盘：竖滑不改数值", () => {
    const onValueChange = vi.fn();
    render(<JadeTranslucencyPad value={40} onValueChange={onValueChange} />);
    const pad = screen.getByRole("slider", { name: "和田玉透光调节盘" });
    swipeDown(pad);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("圆柱轮播：竖滑不翻页", () => {
    const onIndexChange = vi.fn();
    const items = ["甲", "乙", "丙"].map((title, i) => ({ id: String(i), title, src: "" }));
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <CylinderCarousel items={items as never} onIndexChange={onIndexChange} />
      </MotionConfig>
    );
    const surface = container.querySelector(".touch-pan-y") as HTMLElement;
    swipeDown(surface);
    expect(onIndexChange).not.toHaveBeenCalled();
  });

  it("取色器滑轨：竖滑不改色相", () => {
    const onValueChange = vi.fn();
    render(<ColorPickerPanel defaultValue="#c0392b" onValueChange={onValueChange} />);
    const hue = screen.getByRole("slider", { name: "色相" });
    expect(hue.className).toContain("touch-pan-y");
    swipeDown(hue);
    expect(onValueChange).not.toHaveBeenCalled();
  });
});

describe("纵向和二维拖的组件要长按起手", () => {
  it("取色区：竖滑不取色，长按才跟手", () => {
    vi.useFakeTimers();
    const onValueChange = vi.fn();
    render(<ColorPickerPanel defaultValue="#c0392b" onValueChange={onValueChange} />);
    const area = screen.getByRole("slider", { name: "饱和度与明度" });
    expect(area.className).toContain("touch-manipulation");
    swipeDown(area);
    act(() => vi.advanceTimersByTime(LONG_PRESS_MS + 50));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("滚轮选择器：竖滑不换值", () => {
    vi.useFakeTimers();
    const onValueChange = vi.fn();
    render(
      <WheelPicker
        aria-label="月份"
        options={["一月", "二月", "三月", "四月"]}
        defaultValue="一月"
        onValueChange={onValueChange}
      />
    );
    const wheel = screen.getByRole("spinbutton");
    expect(wheel.className).toContain("touch-manipulation");
    const at = (y: number) => ({ touches: [{ identifier: 0, clientX: 50, clientY: y }], changedTouches: [{ identifier: 0, clientX: 50, clientY: y }] });
    fireEvent.touchStart(wheel, at(200));
    fireEvent.touchMove(wheel, at(170));
    fireEvent.touchMove(wheel, at(80));
    fireEvent.touchEnd(wheel, at(80));
    act(() => vi.advanceTimersByTime(1000));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("下拉刷新：没长按就往下滑，不拉也不刷新", () => {
    vi.useFakeTimers();
    const onRefresh = vi.fn();
    render(
      <PullToRefresh onRefresh={onRefresh}>
        <p>列表</p>
      </PullToRefresh>
    );
    const root = screen.getByRole("region");
    const at = (y: number) => ({ touches: [{ identifier: 0, clientX: 50, clientY: y }], changedTouches: [{ identifier: 0, clientX: 50, clientY: y }] });
    fireEvent.touchStart(root, at(100));
    fireEvent.touchMove(root, at(130));
    fireEvent.touchMove(root, at(320));
    fireEvent.touchEnd(root, at(320));
    act(() => vi.advanceTimersByTime(1000));
    expect(onRefresh).not.toHaveBeenCalled();
  });

  it("拓印：竖滑不拓", () => {
    vi.useFakeTimers();
    render(<RubbingReveal />);
    const canvas = screen.getByRole("img", { name: /拓片画布/ });
    const before = canvas.getAttribute("aria-label");
    swipeDown(canvas);
    act(() => vi.advanceTimersByTime(LONG_PRESS_MS + 50));
    expect(canvas.getAttribute("aria-label")).toBe(before);
  });

  it("排序列表：竖滑过手柄不排序", () => {
    vi.useFakeTimers();
    const onReorder = vi.fn();
    render(
      <SortableStack
        defaultItems={[
          { id: "a", label: "甲" },
          { id: "b", label: "乙" },
        ]}
        getItemLabel={(item) => item.label}
        renderItem={(item) => item.label}
        onItemsChange={onReorder}
      />
    );
    const handle = screen.getAllByRole("button", { name: /调整/ })[0];
    expect(handle.className).toContain("touch-manipulation");
    swipeDown(handle);
    act(() => vi.advanceTimersByTime(LONG_PRESS_MS + 50));
    expect(onReorder).not.toHaveBeenCalled();
  });

  it("工作流画布：竖滑过节点不选中、不挪动，轻点才选中", () => {
    vi.useFakeTimers();
    const onSelectedChange = vi.fn();
    const onNodesChange = vi.fn();
    render(
      <WorkflowNodeCanvas
        defaultNodes={[{ id: "n1", kind: "trigger", title: "收到工单", x: 40, y: 40 }]}
        defaultEdges={[]}
        onSelectedChange={onSelectedChange}
        onNodesChange={onNodesChange}
      />
    );
    const node = document.querySelector("[data-workflow-node]") as HTMLElement;
    swipeDown(node);
    act(() => vi.advanceTimersByTime(LONG_PRESS_MS + 50));
    expect(onSelectedChange).not.toHaveBeenCalled();
    expect(onNodesChange).not.toHaveBeenCalled();

    fireEvent.pointerDown(node, touch(2, 100, 100));
    fireEvent.pointerUp(node, touch(2, 102, 101));
    expect(onSelectedChange).toHaveBeenCalledTimes(1);
  });
});

describe("只点按的组件", () => {
  it("音效面板：触屏滑过不发声，点按才响", () => {
    const onTrigger = vi.mocked(playSound);
    onTrigger.mockClear();
    render(<SoundPad />);
    const pad = screen.getAllByRole("button")[0];
    expect(pad.className).toContain("touch-manipulation");
    fireEvent.pointerDown(pad, touch(1, 10, 10));
    fireEvent.pointerCancel(pad, touch(1, 10, 60));
    expect(onTrigger).not.toHaveBeenCalled();

    fireEvent.pointerDown(pad, touch(2, 10, 10));
    fireEvent.pointerUp(pad, touch(2, 10, 10));
    fireEvent.click(pad, { detail: 1 });
    expect(onTrigger).toHaveBeenCalledTimes(1);
  });
});

describe("PreviewFit 触屏闸门", () => {
  it("没点过之前挡住演示，点空白处照常冒泡，点按钮才交手势并替这一下点击生效", () => {
    const onPress = vi.fn();
    const onOuter = vi.fn();
    const { container } = render(
      <div onClick={onOuter}>
        <PreviewFit interactive>
          <div>
            <button type="button" onClick={onPress}>
              演示按钮
            </button>
          </div>
        </PreviewFit>
      </div>
    );
    const stage = container.querySelector("[data-touch-armed]") as HTMLElement;
    expect(stage).toHaveAttribute("data-touch-armed", "false");
    const shield = container.querySelector(".preview-touch-shield") as HTMLElement;
    expect(shield).toBeTruthy();

    const button = screen.getByRole("button", { name: "演示按钮" });
    const spy = vi.fn<(x: number, y: number) => Element | null>();
    document.elementFromPoint = spy;

    spy.mockReturnValue(button.parentElement);
    fireEvent.click(shield);
    expect(onOuter).toHaveBeenCalledTimes(1);
    expect(onPress).not.toHaveBeenCalled();
    expect(stage).toHaveAttribute("data-touch-armed", "false");

    spy.mockReturnValue(button);
    fireEvent.click(shield);
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(stage).toHaveAttribute("data-touch-armed", "true");
    expect(container.querySelector(".preview-touch-shield")).toBeNull();

    fireEvent.pointerDown(document.body);
    expect(stage).toHaveAttribute("data-touch-armed", "false");
  });
});
