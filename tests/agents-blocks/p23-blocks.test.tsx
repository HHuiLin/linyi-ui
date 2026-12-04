import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { FloatingActionBar } from "@/registry/blocks/floating-action-bar/component";
import { DynamicIsland } from "@/registry/blocks/dynamic-island/component";
import { CommandPalette } from "@/registry/blocks/command-palette-block/component";
import { ProjectFolder } from "@/registry/blocks/project-folder/component";

describe("P23-4 区块复查", () => {
  it("所有引入 motion/react 的 blocks 组件均接入 useReducedMotion 且无 mode='wait'", () => {
    const dir = path.join(process.cwd(), "src", "registry", "blocks");
    const slugs = readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => e.name);
    const missingReduced: string[] = [];
    const modeWait: string[] = [];
    const unguardedCss: string[] = [];
    for (const slug of slugs) {
      const src = readFileSync(path.join(dir, slug, "component.tsx"), "utf8");
      if (/from ["']motion\/react["']/.test(src) && !src.includes("useReducedMotion")) {
        missingReduced.push(slug);
      }
      if (src.includes('mode="wait"')) {
        modeWait.push(slug);
      }
      if (/animate-(spin|pulse|bounce|ping)/.test(src) && !src.includes("motion-reduce:animate-none")) {
        unguardedCss.push(slug);
      }
    }
    expect(missingReduced).toEqual([]);
    expect(modeWait).toEqual([]);
    expect(unguardedCss).toEqual([]);
  });

  it("FloatingActionBar 支持 confirmDelete 胶囊内展开二次确认", () => {
    const onDelete = vi.fn();
    const { container } = render(
      <FloatingActionBar selectedCount={3} confirmDelete onDelete={onDelete} onCopy={() => {}} />
    );
    const bar = container.querySelector('[data-slot="floating-action-bar"]');
    expect(bar).toHaveAttribute("data-state", "ready");

    fireEvent.click(screen.getByRole("button", { name: "删除选中项" }));
    expect(onDelete).not.toHaveBeenCalled();
    expect(bar).toHaveAttribute("data-state", "confirming");
    expect(screen.getByText("确认删除？")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "确认删除选中项" }));
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(bar).toHaveAttribute("data-state", "ready");
  });

  it("DynamicIsland 展开收起同步 data-state 并响应 Escape 关闭", () => {
    const { container } = render(<DynamicIsland />);
    const root = container.querySelector('[data-slot="dynamic-island"]');
    expect(root).toHaveAttribute("data-state", "closed");

    const toggleBtn = screen.getByRole("button", { expanded: false });
    fireEvent.click(toggleBtn);
    expect(root).toHaveAttribute("data-state", "open");

    fireEvent.keyDown(root!, { key: "Escape" });
    expect(root).toHaveAttribute("data-state", "closed");
  });

  it("CommandPalette 支持键盘切换高亮并展示执行反馈", () => {
    render(<CommandPalette />);
    const input = screen.getByRole("combobox");
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.getByRole("status")).toHaveTextContent("已触发");
  });

  it("ProjectFolder 点击展开卡片并更新 aria-expanded", () => {
    render(<ProjectFolder />);
    const trigger = screen.getByRole("button", { name: /Linyi UI 资产/ });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
  });
});
