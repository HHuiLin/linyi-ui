import { act, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DEMOS } from "../support/demos";
import { findSevereViolations, formatViolations } from "../support/axe";

// 全部 128 个组件演示：零严重 / 致命级无障碍违规
describe("组件演示无障碍校验", () => {
  for (const demo of DEMOS) {
    it(`${demo.key} 无严重无障碍违规`, async () => {
      const Demo = await demo.load();
      let container!: HTMLElement;
      await act(async () => {
        ({ container } = render(<Demo />));
      });
      const violations = await findSevereViolations(container);
      expect(violations, formatViolations(violations)).toEqual([]);
    });
  }
});
