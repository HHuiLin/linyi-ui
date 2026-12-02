import { describe, expect, it } from "vitest";
import { frameEnterScale, frameWidthPx } from "@/components/blocks/frame-width";

describe("区块预览宽度", () => {
  it("网页跟舞台一样宽", () => {
    expect(frameWidthPx("desktop", 1200)).toBe(1200);
    expect(frameWidthPx("desktop", 320)).toBe(320);
    expect(frameWidthPx("desktop", 0)).toBe(0);
  });

  it("只在两档宽度不同时给出缩放起点", () => {
    expect(frameEnterScale(1200, 390)).toBeCloseTo(1200 / 390);
    expect(frameEnterScale(390, 390)).toBe(1);
    expect(frameEnterScale(0, 390)).toBe(1);
  });
});
