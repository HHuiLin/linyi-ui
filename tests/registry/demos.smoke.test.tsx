import { act, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DEMOS } from "../support/demos";

describe("全部组件演示可渲染", () => {
  it("收录 128 个以上组件演示", () => {
    expect(DEMOS.length).toBeGreaterThanOrEqual(128);
  });

  for (const demo of DEMOS) {
    it(`${demo.key} 渲染不抛错且输出内容`, async () => {
      const Demo = await demo.load();
      let container!: HTMLElement;
      await act(async () => {
        ({ container } = render(<Demo />));
      });
      expect(container.childElementCount).toBeGreaterThan(0);
    });
  }
});
