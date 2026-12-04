import { describe, expect, it } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { Rating } from "@/registry/ui/rating/component";
import {
  NumberField,
  NumberFieldGroup,
  NumberFieldDecrement,
  NumberFieldInput,
  NumberFieldIncrement,
} from "@/registry/ui/number-field/component";
import { Spinner } from "@/registry/ui/spinner/component";
import { TagInput } from "@/registry/ui/tag-input/component";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/registry/ui/tabs/component";
import { Calendar } from "@/registry/ui/calendar/component";
import { Button } from "@/registry/ui/button/component";

describe("P23-1 基础原语复查", () => {
  it("全部 51 个基础原语都写入 data-slot", () => {
    const uiDir = path.join(process.cwd(), "src", "registry", "ui");
    const slugs = readdirSync(uiDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name);
    expect(slugs.length).toBe(51);
    const missing = slugs.filter((slug) => {
      const src = readFileSync(path.join(uiDir, slug, "component.tsx"), "utf8");
      return !src.includes("data-slot");
    });
    expect(missing).toEqual([]);
  });

  it("Button 暴露 data-slot、data-variant、data-size", () => {
    render(
      <Button variant="accent" size="lg">
        提交
      </Button>
    );
    const btn = screen.getByRole("button", { name: "提交" });
    expect(btn).toHaveAttribute("data-slot", "button");
    expect(btn).toHaveAttribute("data-variant", "accent");
    expect(btn).toHaveAttribute("data-size", "lg");
  });

  it("Rating 依次点亮并更新分值与属性", () => {
    const { container } = render(<Rating defaultValue={1} max={5} sound={false} />);
    const slider = screen.getByRole("slider");
    expect(slider).toHaveAttribute("data-slot", "rating");
    expect(slider).toHaveAttribute("aria-valuenow", "1");

    const stars = container.querySelectorAll('[data-slot="rating-item"]');
    expect(stars).toHaveLength(5);
    fireEvent.click(stars[3]);
    expect(slider).toHaveAttribute("aria-valuenow", "4");
    expect(container.querySelectorAll('[data-slot="rating-item"][data-filled="true"]')).toHaveLength(4);
  });

  it("NumberField 非聚焦态展示按位滚动层，聚焦时回到原生输入", () => {
    const { container } = render(
      <NumberField defaultValue={12}>
        <NumberFieldGroup>
          <NumberFieldDecrement />
          <NumberFieldInput aria-label="数量" />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
    );
    expect(container.querySelector('[data-slot="number-field"]')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="number-field-roller"]')).toBeInTheDocument();

    const input = screen.getByRole("textbox", { name: "数量" });
    fireEvent.focus(input);
    expect(container.querySelector('[data-slot="number-field-roller"]')).not.toBeInTheDocument();
    fireEvent.blur(input);
    expect(container.querySelector('[data-slot="number-field-roller"]')).toBeInTheDocument();
  });

  it("Spinner 支持四种节奏形态并保留无障碍语义", () => {
    const variants = ["ring", "dots", "bars", "pulse"] as const;
    for (const variant of variants) {
      const { unmount } = render(<Spinner variant={variant} size="lg" />);
      const node = screen.getByRole("status", { name: "正在加载" });
      expect(node).toHaveAttribute("data-slot", "spinner");
      expect(node).toHaveAttribute("data-variant", variant);
      expect(node).toHaveAttribute("data-size", "lg");
      unmount();
    }
  });

  it("TagInput 支持筛选建议胶囊与快捷点选", () => {
    render(
      <TagInput
        defaultValue={["基础"]}
        suggestions={["基础", "动效", "图表"]}
        showSearchIcon
      />
    );
    expect(screen.getByRole("button", { name: "动效" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "基础" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "动效" }));
    expect(screen.getByRole("button", { name: "移除标签 动效" })).toBeInTheDocument();
  });

  it("Tabs 支持 vertical 方向并输出 data-orientation", () => {
    const { container } = render(
      <Tabs defaultValue="a" orientation="vertical">
        <TabsList>
          <TabsTrigger value="a">一</TabsTrigger>
          <TabsTrigger value="b">二</TabsTrigger>
        </TabsList>
        <TabsContent value="a">内容一</TabsContent>
        <TabsContent value="b">内容二</TabsContent>
      </Tabs>
    );
    expect(container.querySelector('[data-slot="tabs"]')).toHaveAttribute(
      "data-orientation",
      "vertical"
    );
  });

  it("Calendar 范围模式渲染连接底带", () => {
    const { container } = render(
      <Calendar
        mode="range"
        defaultMonth={new Date(2026, 11, 1)}
        defaultRangeValue={{
          from: new Date(2026, 11, 5),
          to: new Date(2026, 11, 10),
        }}
      />
    );
    expect(container.querySelector('[data-slot="calendar"]')).toBeInTheDocument();
    expect(
      container.querySelectorAll('[data-slot="calendar-range-band"]').length
    ).toBeGreaterThan(0);
  });
});
