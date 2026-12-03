import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  CATALOG_ITEMS,
  getReleaseDates,
  isNewItem,
  sortByNewest,
  type CatalogItem,
} from "@/data/catalog";
import { CHANGE_NOTES, getChangelog } from "@/data/changelog";
import {
  countNewItems,
  getHomeWallTiles,
  getLatestTiles,
  LATEST_TILE_COUNT,
  WALL_TILE_COUNT,
} from "@/components/home/live-bento-wall";
import { highlightCodeHtml } from "@/lib/highlight-code";

vi.mock("@/components/app-provider", () => ({ useApp: () => ({ showToast: vi.fn() }) }));
vi.mock("@/lib/clipboard", () => ({ copyTextToClipboard: vi.fn(async () => true) }));

const item = (slug: string, since: string, code = "M.01", extra: Partial<CatalogItem> = {}): CatalogItem => ({
  slug,
  section: "motion",
  code,
  name: slug,
  summary: "",
  tier: "free",
  since,
  stageWidth: "card",
  ...extra,
});

/** 把一个老组件的上线日改成某天，其余不动 */
function withSince(slug: string, since: string) {
  return CATALOG_ITEMS.map((i) => (i.slug === slug ? { ...i, since } : i));
}

describe("上线日期 since", () => {
  it("每个组件都有合法的上线日期，不再有手写 isNew", () => {
    for (const i of CATALOG_ITEMS) {
      expect(i.since, i.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect("isNew" in i, i.slug).toBe(false);
    }
  });

  it("「新」只给最近一个上线日，且不超过 30 天", () => {
    const items = [item("a", "2026-12-03"), item("b", "2026-12-02"), item("c", "2026-12-01")];
    expect(isNewItem(items[0], items, "2026-12-03")).toBe(true);
    expect(isNewItem(items[1], items, "2026-12-03")).toBe(false);
    expect(isNewItem(items[2], items, "2026-12-03")).toBe(false);
    expect(isNewItem(items[0], items, "2027-01-10")).toBe(false);
  });

  it("全库里标成新的只占少数", () => {
    const today = getReleaseDates()[0];
    const count = CATALOG_ITEMS.filter((i) => isNewItem(i, CATALOG_ITEMS, today)).length;
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThan(CATALOG_ITEMS.length / 4);
  });

  it("同一天里编号大的排前面", () => {
    const sorted = sortByNewest([item("a", "2026-12-01", "M.10"), item("b", "2026-12-03", "M.02"), item("c", "2026-12-03", "M.09")]);
    expect(sorted.map((i) => i.slug)).toEqual(["c", "b", "a"]);
  });
});

describe("首页展示墙", () => {
  it("置顶最新取六个，只放免费、非区块、不超过卡片宽的", () => {
    const tiles = getLatestTiles();
    expect(tiles).toHaveLength(LATEST_TILE_COUNT);
    for (const t of tiles) {
      const it = CATALOG_ITEMS.find((i) => i.section === t.section && i.slug === t.slug)!;
      expect(it.tier).toBe("free");
      expect(it.section).not.toBe("blocks");
      expect(t.stageWidth).toBeLessThanOrEqual(460);
    }
  });

  it("把一个老组件的 since 改成当天，它排到首页第一位并带新标", () => {
    const today = "2027-01-15";
    const items = withSince("bookshelf", today);
    const wall = getHomeWallTiles("all", items, today);
    expect(wall).toHaveLength(WALL_TILE_COUNT);
    expect(wall[0].slug).toBe("bookshelf");
    expect(wall[0].isNew).toBe(true);
    expect(getLatestTiles(items, today)[0].slug).toBe("bookshelf");
    const day = getChangelog(items)[0];
    expect(day.date).toBe(today);
    expect(day.components.map((i) => i.slug)).toEqual(["bookshelf"]);
    expect(countNewItems(items, today)).toBe(1);
  });

  it("经典组件已进最新时不会在同一面墙里重复", () => {
    const today = "2027-01-15";
    const items = withSince("before-after-slider", today);
    const wall = getHomeWallTiles("all", items, today);
    const keys = wall.map((t) => `${t.section}/${t.slug}`);
    expect(keys[0]).toBe("motion/before-after-slider");
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("按交互方式筛选都能返回对应免费组件且不超宽", () => {
    for (const filter of ["hover", "press", "drag", "type", "loading", "sound"] as const) {
      const tiles = getHomeWallTiles(filter);
      expect(tiles.length, filter).toBeGreaterThanOrEqual(6);
      for (const t of tiles) {
        const it = CATALOG_ITEMS.find((i) => i.section === t.section && i.slug === t.slug)!;
        expect(it.tier).toBe("free");
        expect(t.stageWidth).toBeLessThanOrEqual(460);
      }
    }
  });

  it("任意筛选下带「新」标的组件都连续排在最前，不会落到旧组件后面", () => {
    for (const filter of ["all", "hover", "press", "drag", "type", "loading", "sound"] as const) {
      const tiles = getHomeWallTiles(filter);
      let seenRegular = false;
      for (const t of tiles) {
        if (!t.isNew) seenRegular = true;
        else expect(seenRegular, `${filter}: ${t.slug}`).toBe(false);
      }
    }
  });
});

describe("更新记录", () => {
  it("按天从新到旧，组件和手写条目合在同一天", () => {
    const days = getChangelog();
    const dates = days.map((d) => d.date);
    expect([...dates].sort().reverse()).toEqual(dates);
    for (const date of Object.keys(CHANGE_NOTES)) expect(dates).toContain(date);
    expect(days.reduce((n, d) => n + d.components.length, 0)).toBe(CATALOG_ITEMS.length);
  });

  it("筛选「修复」只留修复条目，不列新组件", async () => {
    const { ChangelogClient } = await import("@/app/changelog/changelog-client");
    render(<ChangelogClient days={getChangelog()} />);
    expect(screen.getAllByText("新增").length).toBeGreaterThan(1);
    await act(async () => {
      fireEvent.click(screen.getByRole("tab", { name: "修复" }));
    });
    const list = document.querySelector("ol")!;
    expect(list.textContent).not.toMatch(/个组件/);
    expect(list.textContent).toMatch(/修复/);
  });
});

describe("代码面板", () => {
  it("上色只写主题变量，没有裸色值", () => {
    const html = highlightCodeHtml('import { a } from "b";\n// 注释\nconst n = 1;\n<Tag />');
    expect(html).toMatch(/var\(--code-keyword\)/);
    expect(html).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
  });

  it("长代码默认折叠，点「展开代码」后换成「收起」", async () => {
    const { CollapsibleCode } = await import("@/components/ui/code-viewer");
    const spy = vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(800);
    render(<CollapsibleCode html={highlightCodeHtml("x\n".repeat(40))} label="用法" />);
    const btn = screen.getByRole("button", { name: "展开代码" });
    expect(btn).toHaveAttribute("aria-expanded", "false");
    const region = screen.getByRole("region", { name: "用法" });
    expect(region.style.maxHeight).toBe("168.5px");
    await act(async () => {
      fireEvent.click(btn);
    });
    expect(screen.getByRole("button", { name: "收起" })).toHaveAttribute("aria-expanded", "true");
    expect(region.style.maxHeight).toBe("800px");
    spy.mockRestore();
  });

  it("短代码不折叠，也不出现展开胶囊", async () => {
    const { CollapsibleCode } = await import("@/components/ui/code-viewer");
    const spy = vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(120);
    render(<CollapsibleCode html={highlightCodeHtml("x")} />);
    expect(screen.queryByRole("button", { name: "展开代码" })).toBeNull();
    spy.mockRestore();
  });

  it("圆形复制钮复制后播报「已复制」", async () => {
    const { CodeCopyButton } = await import("@/components/ui/code-viewer");
    render(<CodeCopyButton text="abc" label="复制用法" />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "复制用法" }));
    });
    expect(screen.getByRole("status")).toHaveTextContent("已复制");
  });
});
