import { describe, expect, it } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  MorphingDialog,
  MorphingDialogTrigger,
  MorphingDialogContent,
  MorphingDialogTitle,
  MorphingDialogClose,
} from "@/registry/motion/morphing-dialog/component";
import { SegmentedControl } from "@/registry/motion/segmented-control/component";
import { MorphingText } from "@/registry/motion/morphing-text/component";

describe("P23-2 动效分区复查", () => {
  it("所有引入 motion/react 的动效组件均显式接入 useReducedMotion", () => {
    const dir = path.join(process.cwd(), "src", "registry", "motion");
    const slugs = readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => e.name);
    const missing = slugs.filter((slug) => {
      const src = readFileSync(path.join(dir, slug, "component.tsx"), "utf8");
      return /from ["']motion\/react["']/.test(src) && !src.includes("useReducedMotion");
    });
    expect(missing).toEqual([]);
  });

  it("MorphingDialog 支持 origin='center' 从中心形变展开与关闭", () => {
    render(
      <MorphingDialog origin="center">
        <MorphingDialogTrigger>打开中心弹窗</MorphingDialogTrigger>
        <MorphingDialogContent>
          <MorphingDialogTitle>中心形变标题</MorphingDialogTitle>
          <MorphingDialogClose />
        </MorphingDialogContent>
      </MorphingDialog>
    );
    fireEvent.click(screen.getByRole("button", { name: "打开中心弹窗" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("中心形变标题")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "关闭" }));
  });

  it("SegmentedControl 暴露 data-slot 与共享布局指示条", () => {
    const { container } = render(
      <SegmentedControl options={["概览", "详情", "日志"]} defaultValue="概览" />
    );
    expect(container.querySelector('[data-slot="segmented-control"]')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="segmented-control-indicator"]')).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "详情" }));
    expect(screen.getByRole("tab", { name: "详情" })).toHaveAttribute("aria-selected", "true");
  });

  it("MorphingText 正确渲染无障碍整句文本并平滑切换", () => {
    const { rerender } = render(<MorphingText text="提交" />);
    expect(screen.getByLabelText("提交")).toBeInTheDocument();
    rerender(<MorphingText text="已提交" />);
    expect(screen.getByLabelText("已提交")).toBeInTheDocument();
  });
});
