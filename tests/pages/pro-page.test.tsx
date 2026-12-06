import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CATALOG_ITEMS } from "@/data/catalog";
import { PAGES } from "@/data/pages";
import { TEMPLATES } from "@/data/templates";
import { PRO_DELIVERY, PRO_HERO_POINTS, getProStats } from "@/data/pro-sales";
import { PRO_GROUPS, findProGroup, visibleProGroups } from "@/data/pro-index";
import { AppProvider } from "@/components/app-provider";
import { ProBentoWall } from "@/components/pricing/pro-bento-wall";
import { ProBlockIndex } from "@/components/pricing/pro-block-index";
import { BlockSceneShowcase } from "@/components/blocks/block-scene-showcase";
import { ProDeliveryGrid, ProHeroPoints } from "@/components/pricing/pro-selling-points";
import { parsePlanQuery, selectionNote } from "@/components/pricing/plan-query";
import PricingRoute from "@/app/pricing/page";
import ProPage from "@/app/pro/page";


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

  it("阶段 25 之后 Pro 区块是 46 个", () => {
    expect(getProStats().blocks).toBe(46);
  });
});

describe("Pro 区块分组", () => {
  const proBlocks = CATALOG_ITEMS.filter((i) => i.section === "blocks" && i.tier === "pro").map((i) => i.slug);

  it("每个 Pro 区块恰好属于一个分组，分组里没有别的 slug", () => {
    const listed = PRO_GROUPS.flatMap((g) => g.slugs);
    expect(new Set(listed).size).toBe(listed.length);
    expect([...listed].sort()).toEqual([...proBlocks].sort());
  });

  it("九个分组按落地页顺序排列，每组至少一个", () => {
    expect(PRO_GROUPS.map((g) => g.id)).toEqual(["hero", "navigation", "feature", "trust", "pricing", "dashboard", "account", "ai", "oriental"]);
    expect(PRO_GROUPS.find((g) => g.id === "navigation")?.label).toBe("导航与页脚");
    expect(PRO_GROUPS.find((g) => g.id === "trust")?.label).toBe("信任与背书");
    for (const g of PRO_GROUPS) expect(g.slugs.length).toBeGreaterThan(0);
    expect(findProGroup("testimonials-wall")).toBe("trust");
    expect(findProGroup("logo-marquee-wall")).toBe("trust");
    expect(findProGroup("changelog-feed")).toBe("feature");
    expect(findProGroup("site-footer-matrix")).toBe("navigation");
    expect(findProGroup("pricing-matrix")).toBe("pricing");
    expect(findProGroup("button")).toBeUndefined();
  });
});

describe("Pro 卡片墙与索引", () => {
  it("卡片墙的筛选是全部加各用途分组，计数都大于 0", () => {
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

  it("索引是一排文字链接：全部、各分组、完整单页、整站模板，没有编号和数量", async () => {
    const user = userEvent.setup();
    const picked: string[] = [];
    render(<ProBlockIndex active="all" onSelect={(id) => picked.push(id)} />);
    const nav = screen.getByRole("navigation", { name: "Pro 区块分类" });
    const links = within(nav).getAllByRole("link");
    expect(links.map((a) => a.textContent)).toEqual(["全部", ...PRO_GROUPS.map((g) => g.label), "完整单页", "整站模板"]);
    expect(nav.textContent).not.toMatch(/\d/);
    expect(within(nav).getByRole("link", { name: "完整单页" })).toHaveAttribute("href", "/blocks#pages");
    expect(within(nav).getByRole("link", { name: "整站模板" })).toHaveAttribute("href", "#pro-templates");
    await user.click(within(nav).getByRole("link", { name: "AI 工作台" }));
    await user.click(within(nav).getByRole("link", { name: "全部" }));
    expect(picked).toEqual(["ai", "all"]);
  });

  it("索引标出卡片墙当前的分类", () => {
    render(<ProBlockIndex active="pricing" onSelect={() => {}} />);
    const nav = screen.getByRole("navigation", { name: "Pro 区块分类" });
    expect(within(nav).getByRole("link", { name: "定价与转化" })).toHaveAttribute("aria-current", "true");
    expect(within(nav).getByRole("link", { name: "全部" })).not.toHaveAttribute("aria-current");
  });
});

const SCENES = [
  { slug: "hero-showcase-scroll", label: "首屏" },
  { slug: "pricing-matrix", label: "定价" },
  { slug: "agent-chat-shell", label: "AI 工作台" },
] as const;

describe("区块预览窗", () => {
  it("键盘左右、Home、End 切换标签", async () => {
    const user = userEvent.setup();
    render(<AppProvider><BlockSceneShowcase scenes={SCENES} ariaLabel="Pro 区块" layoutId="t" /></AppProvider>);
    screen.getByRole("tab", { name: "首屏" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "定价" })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "AI 工作台" })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{Home}");
    expect(screen.getByRole("tab", { name: "首屏" })).toHaveFocus();
  });

  it("deferUntilVisible 时，进入视口前没有 iframe，进入后有", () => {
    const original = globalThis.IntersectionObserver;
    globalThis.IntersectionObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    } as never;
    const { container, unmount } = render(
      <AppProvider><BlockSceneShowcase scenes={SCENES} ariaLabel="Pro 区块" layoutId="t" deferUntilVisible /></AppProvider>
    );
    expect(container.querySelector("iframe")).toBeNull();
    unmount();
    globalThis.IntersectionObserver = original;
    const again = render(
      <AppProvider><BlockSceneShowcase scenes={SCENES} ariaLabel="Pro 区块" layoutId="t" deferUntilVisible /></AppProvider>
    );
    expect(again.container.querySelector("iframe")).not.toBeNull();
  });

  it("caption 跟着当前标签变", async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <BlockSceneShowcase scenes={SCENES} ariaLabel="Pro 区块" layoutId="t" caption={(s) => `当前：${s.label}`} />
      </AppProvider>
    );
    await user.click(screen.getByRole("tab", { name: "定价" }));
    expect(screen.getByText("当前：定价")).toBeVisible();
  });
});

describe("Pro 卖点", () => {
  it("首屏三条、网格四格都渲染出来", () => {
    render(
      <>
        <ProHeroPoints />
        <ProDeliveryGrid />
      </>
    );
    expect(PRO_HERO_POINTS).toHaveLength(3);
    expect(PRO_DELIVERY).toHaveLength(4);
    for (const text of PRO_HERO_POINTS) expect(screen.getByText(text)).toBeVisible();
    for (const item of PRO_DELIVERY) expect(screen.getByRole("heading", { name: item.title })).toBeVisible();
  });

  it("卖点不承诺测试没覆盖的内容", () => {
    const text = PRO_DELIVERY.map((item) => item.desc).join("");
    expect(text).not.toMatch(/焦点顺序/);
  });
});

describe("定价预选参数", () => {
  it("地址栏参数读成同一档", () => {
    expect(parsePlanQuery("?plan=bundle&audience=team&seats=5")).toEqual({ sku: "bundle", audience: "team", seats: 5 });
  });

  it("选档提示只写一次周期", () => {
    expect(selectionNote({ sku: "blocks-lifetime", audience: "individual", seats: 1, unitPrice: 899, totalPrice: 899 })).toBe("已选择 Pro 区块与整页（¥899 买断）");
    expect(selectionNote({ sku: "blocks-yearly", audience: "team", seats: 5, unitPrice: 599, totalPrice: 2995 })).toBe("已选择 Pro 区块与整页（5 席位 · ¥2,995/年）");
    expect(selectionNote({ sku: "bundle", audience: "individual", seats: 1, unitPrice: 1199, totalPrice: 1199 })).toBe("已选择 Pro 全量含模板（¥1,199 买断）");
  });

  it("乱写的值一律不预选", () => {
    expect(parsePlanQuery("")).toBeNull();
    expect(parsePlanQuery("?plan=hack")).toBeNull();
    expect(parsePlanQuery("?plan=free")).toBeNull();
    expect(parsePlanQuery("?plan=bundle&audience=alien")).toEqual({ sku: "bundle", audience: "individual", seats: 1 });
    expect(parsePlanQuery("?plan=bundle&audience=team&seats=abc")).toEqual({ sku: "bundle", audience: "team", seats: 2 });
    expect(parsePlanQuery("?plan=bundle&audience=team&seats=999")).toEqual({ sku: "bundle", audience: "team", seats: 50 });
  });
});

describe("定价页读取预选", () => {
  it("带着团队全量的参数进来，授权区写明已选档位和席位，矩阵切到团队", async () => {
    window.history.replaceState(null, "", "/pricing/?plan=bundle&audience=team&seats=5");
    render(<AppProvider><PricingRoute /></AppProvider>);
    expect(await screen.findByText(/已选择 Pro 全量含模板（5 席位/)).toBeVisible();
    expect(screen.getByRole("tab", { name: /团队/ })).toHaveAttribute("aria-selected", "true");
    window.history.replaceState(null, "", "/");
  });

  it("区块档买断只写一次周期", async () => {
    window.history.replaceState(null, "", "/pricing/?plan=blocks-lifetime&audience=team&seats=5");
    render(<AppProvider><PricingRoute /></AppProvider>);
    expect(await screen.findByText("已选择 Pro 区块与整页（买断）（5 席位）")).toBeVisible();
    window.history.replaceState(null, "", "/");
  });

  it("从 /pro 带着档位进来，直接落到授权区，不再停在同一排价格卡上", async () => {
    const spy = vi.spyOn(Element.prototype, "scrollIntoView");
    window.history.replaceState(null, "", "/pricing/?plan=bundle&audience=individual&seats=1#license-unlock");
    render(<AppProvider><PricingRoute /></AppProvider>);
    await screen.findByText("已选择 Pro 全量含模板");
    await vi.waitFor(() => expect(spy.mock.contexts).toContain(document.getElementById("license-unlock")));
    spy.mockRestore();
    window.history.replaceState(null, "", "/");
  });

  it("在对照表里选区块档，提示只写一次周期", async () => {
    const user = userEvent.setup();
    window.history.replaceState(null, "", "/pricing/");
    render(<AppProvider><PricingRoute /></AppProvider>);
    // 对照表桌面和手机各有一份按钮，点第一个
    await user.click(screen.getAllByRole("button", { name: "选择Pro 区块与整页" })[0]);
    expect(within(document.getElementById("license-unlock")!).getByText("已选择 Pro 区块与整页（¥899 买断）")).toBeVisible();
    window.history.replaceState(null, "", "/");
  });

  it("参数乱写时不预选", () => {
    window.history.replaceState(null, "", "/pricing/?plan=hack");
    render(<AppProvider><PricingRoute /></AppProvider>);
    expect(screen.queryByText(/已选择/)).toBeNull();
    window.history.replaceState(null, "", "/");
  });
});

describe("Pro 页版块顺序", () => {
  it("二级标题按设计文档第四章排列，且没有虚构评价", () => {
    render(<AppProvider><ProPage /></AppProvider>);
    const h2 = screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent ?? "");
    const order = ["Pro 区块实景", "区块索引", "模板", "交付方式", "算一下", "选择方案", "常见问题", "挑好区块", "全部 Pro"];
    const positions = order.map((name) => h2.findIndex((t) => t.startsWith(name)));
    expect(positions.every((p) => p >= 0), JSON.stringify(h2)).toBe(true);
    expect([...positions].sort((a, b) => a - b)).toEqual(positions);
    // 卡片墙里的 testimonials-wall 是在售区块自己的演示；墙以外的页面不能出现虚构评价
    const wall = document.getElementById("pro-all-wall")!;
    const outside = screen.queryAllByText(/顾明|沈青|许然/).filter((el) => !wall.contains(el));
    expect(outside).toHaveLength(0);
  });

  it("点索引里的「定价与转化」，卡片墙切到这一组", async () => {
    const user = userEvent.setup();
    render(<AppProvider><ProPage /></AppProvider>);
    await user.click(within(screen.getByRole("navigation", { name: "Pro 区块分类" })).getByRole("link", { name: "定价与转化" }));
    expect(screen.getByRole("tab", { name: /定价与转化/ })).toHaveAttribute("aria-selected", "true");
  });

  it("先在索引点了分组，再点「浏览全部」，卡片墙回到全部", async () => {
    const user = userEvent.setup();
    render(<AppProvider><ProPage /></AppProvider>);
    await user.click(within(screen.getByRole("navigation", { name: "Pro 区块分类" })).getByRole("link", { name: "定价与转化" }));
    await user.click(screen.getByRole("link", { name: /浏览全部 \d+ 个 Pro 区块/ }));
    // 卡片墙里的演示也有「全部」标签，只看卡片墙自己的筛选条（第一个带 aria-label 的那个）
    const wall = document.getElementById("pro-all-wall")!;
    const wallAll = within(wall).getAllByRole("tab", { name: "全部" })[0];
    expect(wallAll).toHaveAttribute("aria-label", "全部");
    expect(wallAll).toHaveAttribute("aria-selected", "true");
  });

  it("减弱动效时，索引跳转不用平滑滚动", async () => {
    const user = userEvent.setup();
    const original = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    })) as typeof window.matchMedia;
    const spy = vi.spyOn(Element.prototype, "scrollIntoView");
    render(<AppProvider><ProPage /></AppProvider>);
    await user.click(within(screen.getByRole("navigation", { name: "Pro 区块分类" })).getByRole("link", { name: "AI 工作台" }));
    expect(spy).toHaveBeenCalledWith(expect.objectContaining({ behavior: "auto" }));
    spy.mockRestore();
    window.matchMedia = original;
  });

  it("在定价里选全量，留在本页：授权区写明所选档位并平滑滚过去", async () => {
    const user = userEvent.setup();
    routerPush.mockClear();
    const spy = vi.spyOn(Element.prototype, "scrollIntoView");
    render(<AppProvider><ProPage /></AppProvider>);
    const plans = document.getElementById("pro-plans")!;
    const buttons = within(plans).getAllByRole("button", { name: "选择此档" });
    await user.click(buttons[buttons.length - 1]);
    expect(routerPush).not.toHaveBeenCalled();
    const unlock = document.getElementById("license-unlock")!;
    expect(plans.contains(unlock)).toBe(true);
    expect(within(unlock).getByText("已选择 Pro 全量含模板（¥1,199 买断）")).toBeVisible();
    const call = spy.mock.contexts.indexOf(unlock);
    expect(call).toBeGreaterThanOrEqual(0);
    expect(spy.mock.calls[call][0]).toEqual(expect.objectContaining({ behavior: "smooth" }));
    spy.mockRestore();
  });

  it("减弱动效时，选档跳到授权区不用平滑滚动", async () => {
    const user = userEvent.setup();
    const original = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    })) as typeof window.matchMedia;
    const spy = vi.spyOn(Element.prototype, "scrollIntoView");
    render(<AppProvider><ProPage /></AppProvider>);
    const buttons = within(document.getElementById("pro-plans")!).getAllByRole("button", { name: "选择此档" });
    await user.click(buttons[0]);
    const call = spy.mock.contexts.indexOf(document.getElementById("license-unlock")!);
    expect(spy.mock.calls[call]?.[0]).toEqual(expect.objectContaining({ behavior: "auto" }));
    spy.mockRestore();
    window.matchMedia = original;
  });
});

describe("终审暂缓项", () => {
  it("地址栏只能预选定价矩阵上卖的三档", () => {
    expect(parsePlanQuery("?plan=blocks-yearly")?.sku).toBe("blocks-yearly");
    expect(parsePlanQuery("?plan=blocks-lifetime")?.sku).toBe("blocks-lifetime");
    expect(parsePlanQuery("?plan=bundle")?.sku).toBe("bundle");
    for (const sku of ["ui-yearly", "ui-lifetime", "oriental-kit", "ai-kit"]) {
      expect(parsePlanQuery(`?plan=${sku}`)).toBeNull();
    }
  });

  it("预览窗的标签指向面板，面板由当前标签命名", async () => {
    const user = userEvent.setup();
    render(<AppProvider><BlockSceneShowcase scenes={SCENES} ariaLabel="Pro 区块" layoutId="t" /></AppProvider>);
    const panel = screen.getByRole("tabpanel");
    for (const tab of screen.getAllByRole("tab")) expect(tab).toHaveAttribute("aria-controls", panel.id);
    await user.click(screen.getByRole("tab", { name: "定价" }));
    expect(panel).toHaveAttribute("aria-labelledby", screen.getByRole("tab", { name: "定价" }).id);
    expect(screen.getByRole("tabpanel", { name: "定价" })).toBe(panel);
  });

  it("浏览器没有 IntersectionObserver 时，延迟加载直接挂预览", () => {
    const original = globalThis.IntersectionObserver;
    // @ts-expect-error 模拟不支持的浏览器
    delete globalThis.IntersectionObserver;
    try {
      const { container } = render(
        <AppProvider><BlockSceneShowcase scenes={SCENES} ariaLabel="Pro 区块" layoutId="t" deferUntilVisible /></AppProvider>
      );
      expect(container.querySelector("iframe")).not.toBeNull();
    } finally {
      globalThis.IntersectionObserver = original;
    }
  });

  it("延迟加载的占位块用令牌类名", () => {
    const original = globalThis.IntersectionObserver;
    globalThis.IntersectionObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
    } as never;
    try {
      const { container } = render(
        <AppProvider><BlockSceneShowcase scenes={SCENES} ariaLabel="Pro 区块" layoutId="t" deferUntilVisible /></AppProvider>
      );
      const placeholder = screen.getByRole("tabpanel").firstElementChild!;
      expect(placeholder).toHaveClass("bg-canvas");
      expect(container.innerHTML).not.toContain("bg-[var(--bg-canvas)]");
    } finally {
      globalThis.IntersectionObserver = original;
    }
  });

  it("分组数据带「是否隐藏」，隐藏的分组不出现在索引和筛选里", () => {
    for (const g of PRO_GROUPS) expect(typeof g.hidden).toBe("boolean");
    const shown = visibleProGroups([
      { id: "hero", label: "首屏", slugs: ["a"], hidden: false },
      { id: "ai", label: "AI 工作台", slugs: ["b"], hidden: true },
    ]);
    expect(shown.map((g) => g.id)).toEqual(["hero"]);
    expect(visibleProGroups()).toEqual(PRO_GROUPS.filter((g) => !g.hidden));
  });

});
