import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CATALOG_ITEMS } from "@/data/catalog";
import { PAGES } from "@/data/pages";
import { TEMPLATES } from "@/data/templates";
import { getProStats } from "@/data/pro-sales";
import { PRO_GROUPS, findProGroup } from "@/data/pro-index";
import { AppProvider } from "@/components/app-provider";
import { ProBentoWall } from "@/components/pricing/pro-bento-wall";
import { ProBlockIndex } from "@/components/pricing/pro-block-index";


const routerPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: routerPush, prefetch: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => "/pro/",
}));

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

describe("Pro 区块分组", () => {
  const proBlocks = CATALOG_ITEMS.filter((i) => i.section === "blocks" && i.tier === "pro").map((i) => i.slug);

  it("每个 Pro 区块恰好属于一个分组，分组里没有别的 slug", () => {
    const listed = PRO_GROUPS.flatMap((g) => g.slugs);
    expect(new Set(listed).size).toBe(listed.length);
    expect([...listed].sort()).toEqual([...proBlocks].sort());
  });

  it("八个分组按固定顺序排列，每组至少一个", () => {
    expect(PRO_GROUPS.map((g) => g.id)).toEqual(["hero", "feature", "pricing", "brand", "dashboard", "account", "ai", "oriental"]);
    for (const g of PRO_GROUPS) expect(g.slugs.length).toBeGreaterThan(0);
    expect(findProGroup("pricing-matrix")).toBe("pricing");
    expect(findProGroup("button")).toBeUndefined();
  });
});

describe("Pro 卡片墙与索引", () => {
  it("卡片墙的筛选是全部加八个用途分组，计数都大于 0", () => {
    render(<AppProvider><ProBentoWall mode="all" heading="全部 Pro" /></AppProvider>);
    const tabs = screen.getAllByRole("tab");
    expect(tabs.map((t) => t.textContent?.replace(/\d+/g, "").trim())).toEqual(["全部", ...PRO_GROUPS.map((g) => g.label)]);
    for (const tab of tabs) expect(Number(tab.textContent?.match(/\d+/)?.[0])).toBeGreaterThan(0);
  });

  it("切到「定价与转化」后只剩这一组的卡片", async () => {
    const user = userEvent.setup();
    render(<AppProvider><ProBentoWall mode="all" heading="全部 Pro" /></AppProvider>);
    await user.click(screen.getByRole("tab", { name: /定价与转化/ }));
    const group = PRO_GROUPS.find((g) => g.id === "pricing")!;
    expect(screen.getAllByRole("article")).toHaveLength(group.slugs.length);
  });

  it("索引列出八个分组、完整单页、整站模板，点分组回调对应 id", async () => {
    const user = userEvent.setup();
    const picked: string[] = [];
    render(<ProBlockIndex onSelectGroup={(id) => picked.push(id)} />);
    for (const g of PRO_GROUPS) expect(screen.getByRole("button", { name: new RegExp(g.label) })).toBeVisible();
    expect(screen.getByRole("link", { name: /完整单页/ })).toHaveAttribute("href", "/blocks#pages");
    expect(screen.getByRole("link", { name: /整站模板/ })).toHaveAttribute("href", "#pro-templates");
    await user.click(screen.getByRole("button", { name: /AI 工作台/ }));
    expect(picked).toEqual(["ai"]);
  });
});
