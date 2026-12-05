import { describe, expect, it } from "vitest";
import { CATALOG_ITEMS } from "@/data/catalog";
import { PAGES } from "@/data/pages";
import { TEMPLATES } from "@/data/templates";
import { getProStats } from "@/data/pro-sales";

describe("Pro 页数字", () => {
  it("四个数都从数据文件算，且都大于 0", () => {
    const stats = getProStats();
    expect(stats.blocks).toBe(CATALOG_ITEMS.filter((i) => i.section === "blocks" && i.tier === "pro").length);
    expect(stats.pages).toBe(PAGES.length);
    expect(stats.templates).toBe(TEMPLATES.length);
    expect(stats.free).toBe(CATALOG_ITEMS.filter((i) => i.tier === "free").length);
    for (const value of Object.values(stats)) expect(value).toBeGreaterThan(0);
  });
});
