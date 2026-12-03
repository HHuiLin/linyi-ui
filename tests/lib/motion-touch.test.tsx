import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  BLUR,
  EASE_LEAVE,
  SPRING_SWAP,
  panelRecipe,
  revealLabelRecipe,
  rollRecipe,
  staggerDelay,
  swapIconRecipe,
  swapTextRecipe,
} from "@/lib/motion";
import { clampVelocity, createVelocityTracker, isTapMove, lockAxis, useTapGuard } from "@/lib/touch";

describe("进出配方", () => {
  it("换字从略小略虚处进，离场比进场短", () => {
    const r = swapTextRecipe();
    expect(r.initial).toMatchObject({ opacity: 0, scale: 0.9, filter: `blur(${BLUR.word}px)` });
    expect(r.animate).toMatchObject({ filter: "blur(0px)", transition: SPRING_SWAP });
    expect(r.exit).toMatchObject({ scale: 0.96, transition: EASE_LEAVE });
    expect((EASE_LEAVE as { duration: number }).duration).toBeLessThanOrEqual(0.16);
  });

  it("图标从 0.25 长出，上卷文字按百分比、图标按像素", () => {
    expect(swapIconRecipe().initial).toMatchObject({ scale: 0.25 });
    expect(rollRecipe(false, "%").initial).toMatchObject({ y: "90%" });
    expect(rollRecipe(false, "px").exit).toMatchObject({ y: -12 });
  });

  it("面板虚化走阶梯里最重的一档，横向按方向进出", () => {
    const r = panelRecipe(false, "x", -1);
    expect(r.initial).toMatchObject({ x: -14, filter: `blur(${BLUR.panel}px)` });
    expect(r.exit).toMatchObject({ x: 10, filter: `blur(${BLUR.panelLeave}px)` });
    expect(Math.max(...Object.values(BLUR))).toBeLessThanOrEqual(6);
  });

  it("减弱动效时只剩透明度", () => {
    for (const r of [swapTextRecipe(true), swapIconRecipe(true), rollRecipe(true), panelRecipe(true), revealLabelRecipe(true)]) {
      expect(Object.keys(r.initial)).toEqual(["opacity"]);
      expect(Object.keys(r.exit).filter((k) => k !== "transition")).toEqual(["opacity"]);
    }
  });

  it("错峰总时长封顶", () => {
    expect(staggerDelay(0, 10)).toBe(0);
    expect(staggerDelay(3, 10)).toBeCloseTo(0.075);
    expect(staggerDelay(99, 100, 0.045, 0.6)).toBeLessThanOrEqual(0.6);
  });
});

describe("触控工具", () => {
  it("没移够不锁方向，斜滑偏向交给页面", () => {
    expect(lockAxis(3, 2)).toBeNull();
    expect(lockAxis(12, 2)).toBe("x");
    expect(lockAxis(10, 9)).toBe("y");
  });

  it("位移在 8px 内才算点按，速度封顶", () => {
    expect(isTapMove(4, 5)).toBe(true);
    expect(isTapMove(0, 12)).toBe(false);
    expect(clampVelocity(9000)).toBe(1500);
    expect(clampVelocity(-9000)).toBe(-1500);
  });

  it("按最近几帧算速度", () => {
    const t = createVelocityTracker();
    t.reset(0, 0);
    t.push(50, 50);
    t.push(100, 100);
    expect(t.velocity()).toBeCloseTo(1000);
  });

  it("滑过去不算点击，键盘点击不拦", () => {
    const onClick = vi.fn();
    function Probe() {
      const { handlers } = useTapGuard();
      return (
        <div {...handlers}>
          <button type="button" onClick={onClick}>
            卡片
          </button>
        </div>
      );
    }
    render(<Probe />);
    const button = screen.getByRole("button", { name: "卡片" });
    fireEvent.pointerDown(button, { clientX: 0, clientY: 0 });
    fireEvent.pointerMove(button, { clientX: 0, clientY: 40 });
    fireEvent.click(button, { detail: 1 });
    expect(onClick).not.toHaveBeenCalled();

    fireEvent.pointerDown(button, { clientX: 0, clientY: 0 });
    fireEvent.pointerMove(button, { clientX: 2, clientY: 3 });
    fireEvent.click(button, { detail: 1 });
    expect(onClick).toHaveBeenCalledTimes(1);

    fireEvent.click(button, { detail: 0 });
    expect(onClick).toHaveBeenCalledTimes(2);
  });
});
