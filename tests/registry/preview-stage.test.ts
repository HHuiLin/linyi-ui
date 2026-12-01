import { describe, expect, it } from "vitest";
import { getItemBySlug } from "@/data/catalog";
import { previewStageWidth } from "@/components/ui/preview-fit";

describe("previewStageWidth", () => {
  it("按条目、分区和小控件回退到三档宽度", () => {
    expect(getItemBySlug("data-table")?.stageWidth).toBe("wide");
    expect(previewStageWidth("data-table")).toBe(960);
    expect(previewStageWidth("button")).toBe(240);
    expect(previewStageWidth("input")).toBe(460);
    expect(previewStageWidth("custom", { stageWidth: "card", section: "blocks" })).toBe(460);
    expect(previewStageWidth("custom", { section: "blocks" })).toBe(960);
  });
});
