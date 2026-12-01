import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "@/registry/ui/button/component";
import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from "@/registry/ui/button-group/component";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupTextarea,
} from "@/registry/ui/input-group/component";
import { Item, ItemGroup } from "@/registry/ui/item/component";
import { Kbd, KbdGroup } from "@/registry/ui/kbd/component";
import { Spinner } from "@/registry/ui/spinner/component";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/registry/ui/native-select/component";

describe("ButtonGroup 按钮组", () => {
  it("尺寸从组上传下来，单独写的尺寸仍然优先", () => {
    render(
      <ButtonGroup aria-label="时间范围" size="sm">
        <Button>日</Button>
        <Button size="lg">周</Button>
      </ButtonGroup>
    );
    expect(screen.getByRole("group", { name: "时间范围" })).toHaveAttribute(
      "data-orientation",
      "horizontal"
    );
    expect(screen.getByRole("button", { name: "日" }).className).toContain("h-control-sm");
    expect(screen.getByRole("button", { name: "周" }).className).toContain("h-control-lg");
  });

  it("键盘回车触发组内按钮，纵向组的分隔线改为水平", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <ButtonGroup aria-label="排版" orientation="vertical">
        <Button onClick={onClick}>上</Button>
        <ButtonGroupSeparator />
        <ButtonGroupText>说明</ButtonGroupText>
      </ButtonGroup>
    );
    screen.getByRole("button", { name: "上" }).focus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "horizontal");
    expect(screen.getByText("说明")).toHaveAttribute("data-slot", "button-group-text");
  });
});

describe("InputGroup 输入组", () => {
  it("点前缀聚焦输入框，点按钮不抢走点击", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();
    render(
      <InputGroup aria-label="搜索">
        <InputGroupAddon>https://</InputGroupAddon>
        <InputGroupInput aria-label="网址" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton onClick={onSearch}>查找</InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    );
    await user.click(screen.getByText("https://"));
    expect(screen.getByRole("textbox", { name: "网址" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "查找" }));
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("textbox", { name: "网址" })).not.toHaveFocus();
  });

  it("点说明聚焦文本域，错误态标出并轻晃", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <InputGroup aria-label="备注">
        <InputGroupTextarea aria-label="备注内容" />
        <InputGroupAddon align="block-end">补充</InputGroupAddon>
      </InputGroup>
    );
    await user.click(screen.getByText("补充"));
    expect(screen.getByRole("textbox", { name: "备注内容" })).toHaveFocus();

    rerender(
      <InputGroup aria-label="备注" invalid>
        <InputGroupTextarea aria-label="备注内容" />
      </InputGroup>
    );
    const group = screen.getByRole("group", { name: "备注" });
    expect(group).toHaveAttribute("data-invalid", "true");
    expect(group.className).toContain("ui-input-shake");
  });

  it("禁用时输入框不可编辑", () => {
    render(
      <InputGroup>
        <InputGroupInput aria-label="项目" disabled />
      </InputGroup>
    );
    expect(screen.getByRole("textbox", { name: "项目" })).toBeDisabled();
  });
});

describe("Item 列表行", () => {
  it("整行链接可聚焦，动作按钮单独响应键盘", async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    render(
      <ItemGroup aria-label="文档">
        <Item>
          <button type="button" onClick={onOpen}>
            打开
          </button>
        </Item>
        <Item render={<a href="#review" />}>评审记录</Item>
      </ItemGroup>
    );
    expect(screen.getByRole("list", { name: "文档" })).toBeInTheDocument();
    const link = screen.getByRole("link", { name: "评审记录" });
    link.focus();
    expect(link).toHaveFocus();
    screen.getByRole("button", { name: "打开" }).focus();
    await user.keyboard("{Enter}");
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
});

describe("Kbd 按键", () => {
  it("嵌进按钮后，按钮仍可用回车触发", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <button type="button" onClick={onClick}>
        搜索
        <KbdGroup>
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </button>
    );
    const button = screen.getByRole("button", { name: /搜索/ });
    button.focus();
    await user.keyboard("{Enter}");
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByText("⌘").tagName).toBe("KBD");
  });
});

describe("Spinner 加载指示", () => {
  it("默认可被读屏读到，装饰模式下不占状态", () => {
    const { rerender } = render(<Spinner />);
    expect(screen.getByRole("status", { name: "正在加载" })).toBeInTheDocument();
    rerender(<Spinner decorative label="忽略" />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});

describe("NativeSelect 原生选择", () => {
  it("键盘聚焦后可以选择，受控值只通过回调改变", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    function Harness() {
      const [value, setValue] = React.useState("zh");
      return (
        <NativeSelect
          aria-label="语言"
          value={value}
          onChange={(event) => {
            onChange(event.target.value);
            setValue(event.target.value);
          }}
        >
          <NativeSelectOption value="zh">中文</NativeSelectOption>
          <NativeSelectOption value="en">英文</NativeSelectOption>
        </NativeSelect>
      );
    }
    render(<Harness />);
    const select = screen.getByRole("combobox", { name: "语言" });
    await user.tab();
    expect(select).toHaveFocus();
    await user.selectOptions(select, "en");
    expect(onChange).toHaveBeenCalledWith("en");
    expect(select).toHaveValue("en");
  });

  it("禁用与错误态", () => {
    const { rerender } = render(
      <NativeSelect aria-label="语言" disabled defaultValue="zh">
        <NativeSelectOption value="zh">中文</NativeSelectOption>
      </NativeSelect>
    );
    expect(screen.getByRole("combobox", { name: "语言" })).toBeDisabled();
    rerender(
      <NativeSelect aria-label="语言" invalid defaultValue="zh">
        <NativeSelectOption value="zh">中文</NativeSelectOption>
      </NativeSelect>
    );
    const select = screen.getByRole("combobox", { name: "语言" });
    expect(select).toHaveAttribute("aria-invalid", "true");
    expect(select.parentElement?.className).toContain("ui-input-shake");
  });
});
