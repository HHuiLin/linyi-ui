import * as React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { NavbarBlock } from "@/registry/blocks/navbar-block/component";

describe("NavbarBlock 营销导航栏", () => {
  const items = [
    { id: "product", label: "产品", links: [{ id: "a", label: "工作台", href: "#a", description: "说明" }] },
    { id: "price", label: "定价", href: "#price" },
  ];

  it("滚动容器滚过阈值后收窄，回到顶部恢复", () => {
    const Harness = () => {
      const ref = React.useRef<HTMLDivElement>(null);
      return (
        <div ref={ref} data-testid="scroller">
          <NavbarBlock brand="云栖" items={items} scrollContainer={ref} condenseAt={24} />
        </div>
      );
    };
    render(<Harness />);
    const scroller = screen.getByTestId("scroller");
    const header = document.querySelector('[data-slot="navbar-block"]')!;
    expect(header).toHaveAttribute("data-condensed", "false");
    scroller.scrollTop = 100;
    fireEvent.scroll(scroller);
    expect(header).toHaveAttribute("data-condensed", "true");
    scroller.scrollTop = 0;
    fireEvent.scroll(scroller);
    expect(header).toHaveAttribute("data-condensed", "false");
  });

  it("没传滚动容器时按页面滚动收窄", () => {
    render(<NavbarBlock brand="云栖" items={items} />);
    Object.defineProperty(window, "scrollY", { value: 100, configurable: true });
    fireEvent.scroll(window);
    expect(document.querySelector('[data-slot="navbar-block"]')).toHaveAttribute("data-condensed", "true");
    Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
    fireEvent.scroll(window);
  });

  it("窄屏抽屉里能展开下拉菜单并看到链接", async () => {
    const user = userEvent.setup();
    render(<NavbarBlock brand="云栖" items={items} />);
    await user.click(screen.getByRole("button", { name: "打开导航" }));
    const drawer = await screen.findByRole("dialog", { name: "导航" });
    await user.click(within(drawer).getByRole("button", { name: "产品" }));
    expect(within(drawer).getByRole("link", { name: /工作台/ })).toHaveAttribute("href", "#a");
  });

  it("什么都不传也能渲染示例导航", () => {
    render(<NavbarBlock />);
    expect(screen.getByRole("navigation", { name: "主导航" })).toBeInTheDocument();
  });
});

// 后面的任务会用到
void act;
void vi;
