import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CATALOG_ITEMS } from "@/data/catalog";
import { AppProvider } from "@/components/app-provider";
import { ComponentsShell } from "@/components/components-shell";
import { SiteHeader } from "@/components/site-header";
import { ComponentDetailClient } from "@/app/components/[section]/[slug]/component-detail-client";
import { LikeButton } from "@/registry/motion/like-button/component";
import { playSound } from "@/lib/sound";

vi.mock("@/lib/sound", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/sound")>();
  return {
    ...actual,
    playSound: vi.fn(),
    setSoundMuted: vi.fn(),
    isSoundMuted: vi.fn(() => false),
  };
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("参数调节面板与音效默认约定", () => {
  it("所有组件的参数调节列表不包含尺寸调节和交互音效开关", () => {
    for (const item of CATALOG_ITEMS) {
      for (const param of item.params ?? []) {
        expect(
          param.key === "size" && param.label.includes("尺寸"),
          `${item.section}/${item.slug} 不应包含尺寸参数`
        ).toBe(false);
        expect(
          param.key === "sound",
          `${item.section}/${item.slug} 不应包含音效开关参数`
        ).toBe(false);
      }
    }
  });

  it("组件详情页的参数调节默认处于收起状态，点击参数按钮后展开", async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <ComponentDetailClient section="ui" slug="button" demo={() => <div>demo</div>} />
      </AppProvider>
    );

    const toggle = screen.getByRole("button", { name: "参数" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle.parentElement?.className).toContain("absolute");
    expect(screen.queryByRole("complementary", { name: "参数" })).not.toBeInTheDocument();

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("complementary", { name: "参数" })).toBeInTheDocument();
  });

  it("全站顶栏通栏不限宽，组件页三栏采用 240/1fr/240 对称居中结构", () => {
    const { container } = render(
      <AppProvider>
        <SiteHeader />
        <ComponentsShell>
          <div>stage</div>
        </ComponentsShell>
      </AppProvider>
    );

    const headerInner = container.querySelector("header > div");
    expect(headerInner?.className).toContain("w-full");
    expect(headerInner?.className).not.toContain("max-w-");

    const shellGrid = container.querySelector(".grid");
    expect(shellGrid?.className).toContain("xl:grid-cols-[240px_minmax(0,1fr)_240px]");

    const filterList = screen.getByRole("tablist", { name: "筛选组件分类" });
    const filterTabs = within(filterList).getAllByRole("tab");
    expect(filterTabs).toHaveLength(6);
    expect(filterTabs[0]).toHaveAttribute("aria-selected", "true");
    expect(filterTabs[0]).toHaveTextContent("全部");
    expect(filterTabs[1]).toHaveAttribute("aria-selected", "false");
    expect(within(filterTabs[1]).getByText("基础").className).toContain("w-0");
  });

  it("移动端抽屉不重复列集合入口，顶部为精简 2 列站点导航", async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <SiteHeader />
      </AppProvider>
    );

    await user.click(screen.getByRole("button", { name: "打开导航" }));
    const drawer = screen.getByRole("dialog", { name: "导航" });
    expect(drawer).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "全部组件" })).toHaveLength(1);
    expect(screen.queryByText("明暗外观")).not.toBeInTheDocument();
  });

  it("微交互组件默认开启交互音效，并允许代码传入 sound={false} 关闭", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<LikeButton count={10} />);

    await user.click(screen.getByRole("button", { name: "点赞" }));
    expect(playSound).toHaveBeenCalledTimes(1);

    vi.clearAllMocks();
    rerender(<LikeButton count={10} sound={false} />);
    await user.click(screen.getByRole("button", { name: "点赞" }));
    expect(playSound).not.toHaveBeenCalled();
  });
});
