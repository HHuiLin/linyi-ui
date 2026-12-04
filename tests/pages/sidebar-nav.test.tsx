import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SidebarNav } from "@/components/sidebar-nav";
import { InstantNavContext } from "@/components/site-path";

vi.mock("next/navigation", () => ({
  usePathname: () => "/components/motion/action-swap",
}));

function renderSidebar(path: string) {
  const value = { path, driving: true, open: vi.fn(() => true) };
  return render(
    <InstantNavContext.Provider value={value}>
      <SidebarNav scope="desktop" />
    </InstantNavContext.Provider>
  );
}

describe("侧边栏分类导航 SidebarNav", () => {
  it("在其他分区组件页点击「基础原语」等任意分类，能稳定停留在所选分类且不回弹到「全部」", async () => {
    renderSidebar("/components/motion/action-swap");

    const allTab = screen.getByRole("tab", { name: "全部组件" });
    const uiTab = screen.getByRole("tab", { name: "基础原语" });
    const orientalTab = screen.getByRole("tab", { name: "东方雅集" });

    expect(allTab).toHaveAttribute("aria-selected", "true");
    expect(uiTab).toHaveAttribute("aria-selected", "false");

    await act(async () => {
      fireEvent.click(uiTab);
    });

    expect(uiTab).toHaveAttribute("aria-selected", "true");
    expect(allTab).toHaveAttribute("aria-selected", "false");

    const uiSection = document.querySelector('section[aria-labelledby="nav-sec-desktop-ui"]');
    const motionSection = document.querySelector('section[aria-labelledby="nav-sec-desktop-motion"]');
    expect(uiSection).not.toHaveAttribute("hidden");
    expect(motionSection).toHaveAttribute("hidden");

    await act(async () => {
      fireEvent.click(orientalTab);
    });

    expect(orientalTab).toHaveAttribute("aria-selected", "true");
    expect(uiTab).toHaveAttribute("aria-selected", "false");
    expect(uiSection).toHaveAttribute("hidden");
    expect(document.querySelector('section[aria-labelledby="nav-sec-desktop-oriental"]')).not.toHaveAttribute("hidden");
  });

  it("分类胶囊按钮不带原生 title 属性，避免残留系统提示框", () => {
    renderSidebar("/components");
    const tabs = screen.getAllByRole("tab");
    expect(tabs).toHaveLength(6);
    for (const tab of tabs) {
      expect(tab).not.toHaveAttribute("title");
    }
  });

  it("支持方向键与 Home/End 键盘切换分类", async () => {
    renderSidebar("/components");

    const allTab = screen.getByRole("tab", { name: "全部组件" });
    const uiTab = screen.getByRole("tab", { name: "基础原语" });
    const blocksTab = screen.getByRole("tab", { name: "业务区块" });

    allTab.focus();
    await act(async () => {
      fireEvent.keyDown(allTab, { key: "ArrowRight" });
    });
    expect(uiTab).toHaveAttribute("aria-selected", "true");
    expect(document.activeElement).toBe(uiTab);

    await act(async () => {
      fireEvent.keyDown(uiTab, { key: "End" });
    });
    expect(blocksTab).toHaveAttribute("aria-selected", "true");
    expect(document.activeElement).toBe(blocksTab);

    await act(async () => {
      fireEvent.keyDown(blocksTab, { key: "Home" });
    });
    expect(allTab).toHaveAttribute("aria-selected", "true");
    expect(document.activeElement).toBe(allTab);
  });

  it("已按分区筛选时跳转到另一分区，自动同步到新分区；处于「全部」时保持「全部」", async () => {
    const { rerender } = renderSidebar("/components/motion/action-swap");

    const uiTab = screen.getByRole("tab", { name: "基础原语" });
    const orientalTab = screen.getByRole("tab", { name: "东方雅集" });

    await act(async () => {
      fireEvent.click(uiTab);
    });
    expect(uiTab).toHaveAttribute("aria-selected", "true");

    rerender(
      <InstantNavContext.Provider value={{ path: "/components/oriental/cinnabar-seal", driving: true, open: vi.fn(() => true) }}>
        <SidebarNav scope="desktop" />
      </InstantNavContext.Provider>
    );

    expect(orientalTab).toHaveAttribute("aria-selected", "true");

    const allTab = screen.getByRole("tab", { name: "全部组件" });
    await act(async () => {
      fireEvent.click(allTab);
    });

    rerender(
      <InstantNavContext.Provider value={{ path: "/components/agents/prompt-input", driving: true, open: vi.fn(() => true) }}>
        <SidebarNav scope="desktop" />
      </InstantNavContext.Provider>
    );

    expect(allTab).toHaveAttribute("aria-selected", "true");
  });
});
