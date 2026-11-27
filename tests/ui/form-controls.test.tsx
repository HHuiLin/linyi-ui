import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "@/registry/ui/button/component";
import { Input } from "@/registry/ui/input/component";
import { Textarea } from "@/registry/ui/textarea/component";
import { Checkbox } from "@/registry/ui/checkbox/component";
import { Switch } from "@/registry/ui/switch/component";
import { RadioGroup, RadioGroupItem } from "@/registry/ui/radio-group/component";
import { Slider } from "@/registry/ui/slider/component";
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/ui/number-field/component";
import { Field, FieldControl, FieldError, FieldLabel, Form } from "@/registry/ui/field/component";
import { TagInput } from "@/registry/ui/tag-input/component";
import { ToggleGroup, ToggleGroupItem } from "@/registry/ui/toggle-group/component";

describe("Button 按钮", () => {
  it("点击触发回调并透传 ref", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const ref = React.createRef<HTMLButtonElement>();
    render(
      <Button ref={ref} onClick={onClick}>
        保存
      </Button>
    );
    await user.click(screen.getByRole("button", { name: "保存" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it("键盘回车与空格均可触发", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>提交</Button>);
    screen.getByRole("button").focus();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("禁用与加载态不触发点击", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const { rerender } = render(
      <Button disabled onClick={onClick}>
        提交
      </Button>
    );
    await user.click(screen.getByRole("button"));
    rerender(
      <Button loading onClick={onClick}>
        提交
      </Button>
    );
    await user.click(screen.getByRole("button"));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("render 多态渲染为链接", () => {
    render(<Button render={<a href="/docs" />}>文档</Button>);
    const link = screen.getByRole("link", { name: "文档" });
    expect(link).toHaveAttribute("href", "/docs");
  });
});

describe("Input 与 Textarea", () => {
  it("Input 非受控输入并支持前后缀插槽", async () => {
    const user = userEvent.setup();
    render(<Input aria-label="邮箱" leading={<span>@</span>} trailing={<span>.cn</span>} />);
    const input = screen.getByRole("textbox", { name: "邮箱" });
    await user.type(input, "linyi");
    expect(input).toHaveValue("linyi");
    expect(screen.getByText("@")).toBeInTheDocument();
  });

  it("Input 受控模式由外部状态驱动", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = React.useState("初始");
      return <Input aria-label="名称" value={value} onChange={(e) => setValue(e.target.value.toUpperCase())} />;
    }
    render(<Controlled />);
    const input = screen.getByRole("textbox", { name: "名称" });
    await user.clear(input);
    await user.type(input, "ab");
    expect(input).toHaveValue("AB");
  });

  it("Input invalid 状态写入 aria-invalid", () => {
    render(<Input aria-label="手机号" invalid />);
    expect(screen.getByRole("textbox", { name: "手机号" })).toHaveAttribute("aria-invalid", "true");
  });

  it("Textarea 显示字数统计", async () => {
    const user = userEvent.setup();
    render(<Textarea aria-label="描述" showCount maxLength={20} />);
    await user.type(screen.getByRole("textbox", { name: "描述" }), "你好世界");
    expect(screen.getByText(/4\s*\/\s*20/)).toBeInTheDocument();
  });
});

describe("Checkbox 复选框", () => {
  it("非受控点击与空格切换", async () => {
    const user = userEvent.setup();
    render(<Checkbox aria-label="同意条款" />);
    const box = screen.getByRole("checkbox", { name: "同意条款" });
    expect(box).toHaveAttribute("aria-checked", "false");
    await user.click(box);
    expect(box).toHaveAttribute("aria-checked", "true");
    await user.keyboard(" ");
    expect(box).toHaveAttribute("aria-checked", "false");
  });

  it("受控模式回调新值且不自行切换", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Checkbox aria-label="订阅" checked={false} onCheckedChange={onCheckedChange} />);
    const box = screen.getByRole("checkbox", { name: "订阅" });
    await user.click(box);
    expect(onCheckedChange).toHaveBeenCalledWith(true, expect.anything());
    expect(box).toHaveAttribute("aria-checked", "false");
  });

  it("半选态输出 mixed", () => {
    render(<Checkbox aria-label="全选" indeterminate />);
    expect(screen.getByRole("checkbox", { name: "全选" })).toHaveAttribute("aria-checked", "mixed");
  });
});

describe("Switch 开关", () => {
  it("非受控切换与键盘操作", async () => {
    const user = userEvent.setup();
    render(<Switch aria-label="自动保存" defaultChecked />);
    const sw = screen.getByRole("switch", { name: "自动保存" });
    expect(sw).toHaveAttribute("aria-checked", "true");
    await user.click(sw);
    expect(sw).toHaveAttribute("aria-checked", "false");
    await user.keyboard(" ");
    expect(sw).toHaveAttribute("aria-checked", "true");
  });

  it("受控与禁用", async () => {
    const user = userEvent.setup();
    const onCheckedChange = vi.fn();
    render(<Switch aria-label="通知" checked disabled onCheckedChange={onCheckedChange} />);
    await user.click(screen.getByRole("switch", { name: "通知" }));
    expect(onCheckedChange).not.toHaveBeenCalled();
  });
});

describe("RadioGroup 单选组", () => {
  it("方向键在选项间移动并选中", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <RadioGroup aria-label="套餐" defaultValue="free" onValueChange={onValueChange}>
        <RadioGroupItem value="free" aria-label="免费版" />
        <RadioGroupItem value="pro" aria-label="专业版" />
        <RadioGroupItem value="team" aria-label="团队版" />
      </RadioGroup>
    );
    const free = screen.getByRole("radio", { name: "免费版" });
    expect(free).toHaveAttribute("aria-checked", "true");
    await user.click(free);
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("radio", { name: "专业版" })).toHaveAttribute("aria-checked", "true");
    expect(onValueChange).toHaveBeenLastCalledWith("pro", expect.anything());
  });
});

describe("Slider 滑块", () => {
  it("标签关联滑块并支持方向键调整", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Slider label="音量" defaultValue={40} min={0} max={100} step={10} onValueChange={onValueChange} />);
    const thumb = screen.getByRole("slider", { name: "音量" });
    expect(thumb).toHaveAttribute("aria-valuenow", "40");
    thumb.focus();
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith(50, expect.anything());
    expect(thumb).toHaveAttribute("aria-valuenow", "50");
  });
});

describe("NumberField 数字步进器", () => {
  it("步进按钮与上下限钳制", async () => {
    const user = userEvent.setup();
    render(
      <NumberField defaultValue={9} min={0} max={10}>
        <NumberFieldGroup>
          <NumberFieldDecrement aria-label="减少" />
          <NumberFieldInput aria-label="数量" />
          <NumberFieldIncrement aria-label="增加" />
        </NumberFieldGroup>
      </NumberField>
    );
    const input = screen.getByRole("textbox", { name: "数量" });
    await user.click(screen.getByRole("button", { name: "增加" }));
    expect(input).toHaveValue("10");
    await user.click(screen.getByRole("button", { name: "增加" }));
    expect(input).toHaveValue("10");
    await user.click(screen.getByRole("button", { name: "减少" }));
    expect(input).toHaveValue("9");
  });

  it("方向键调整数值", async () => {
    const user = userEvent.setup();
    render(
      <NumberField defaultValue={3}>
        <NumberFieldGroup>
          <NumberFieldInput aria-label="份数" />
        </NumberFieldGroup>
      </NumberField>
    );
    const input = screen.getByRole("textbox", { name: "份数" });
    await user.click(input);
    await user.keyboard("{ArrowUp}{ArrowUp}");
    expect(input).toHaveValue("5");
  });
});

describe("Field 表单字段", () => {
  it("标签自动关联控件并展示外部错误", () => {
    render(
      <Form errors={{ email: "邮箱格式不正确" }}>
        <Field name="email">
          <FieldLabel>邮箱</FieldLabel>
          <FieldControl />
          <FieldError />
        </Field>
      </Form>
    );
    const control = screen.getByRole("textbox", { name: "邮箱" });
    expect(control).toBeInTheDocument();
    expect(screen.getByText("邮箱格式不正确")).toBeInTheDocument();
  });
});

describe("TagInput 标签输入", () => {
  it("回车与逗号分词、去重与退格移除", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<TagInput aria-label="技能标签" onValueChange={onValueChange} />);
    const input = screen.getByRole("textbox");
    await user.type(input, "React{Enter}Vue，");
    expect(onValueChange).toHaveBeenLastCalledWith(["React", "Vue"]);
    await user.type(input, "react{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(["React", "Vue"]);
    await user.clear(input);
    await user.keyboard("{Backspace}");
    expect(onValueChange).toHaveBeenLastCalledWith(["React"]);
  });

  it("受控模式遵循上限", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<TagInput value={["a", "b"]} maxTags={2} onValueChange={onValueChange} />);
    await user.type(screen.getByRole("textbox"), "c{Enter}");
    expect(onValueChange).not.toHaveBeenCalled();
  });
});

describe("ToggleGroup 切换组", () => {
  it("单选模式切换按下状态", async () => {
    const user = userEvent.setup();
    render(
      <ToggleGroup aria-label="对齐方式" defaultValue={["left"]}>
        <ToggleGroupItem value="left" aria-label="左对齐" />
        <ToggleGroupItem value="center" aria-label="居中" />
      </ToggleGroup>
    );
    const left = screen.getByRole("button", { name: "左对齐" });
    const center = screen.getByRole("button", { name: "居中" });
    expect(left).toHaveAttribute("aria-pressed", "true");
    await user.click(center);
    expect(center).toHaveAttribute("aria-pressed", "true");
    expect(left).toHaveAttribute("aria-pressed", "false");
  });

  it("多选模式可同时按下", async () => {
    const user = userEvent.setup();
    render(
      <ToggleGroup aria-label="文字样式" multiple>
        <ToggleGroupItem value="bold" aria-label="加粗" />
        <ToggleGroupItem value="italic" aria-label="斜体" />
      </ToggleGroup>
    );
    await user.click(screen.getByRole("button", { name: "加粗" }));
    await user.click(screen.getByRole("button", { name: "斜体" }));
    expect(screen.getByRole("button", { name: "加粗" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "斜体" })).toHaveAttribute("aria-pressed", "true");
  });
});
