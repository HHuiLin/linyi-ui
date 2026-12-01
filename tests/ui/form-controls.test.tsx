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
import { PasswordInput, getPasswordStrength } from "@/registry/ui/password-input/component";
import {
  FormattedInput,
  formatValue,
  sanitizeFormatted,
} from "@/registry/ui/formatted-input/component";
import { Rating } from "@/registry/ui/rating/component";
import { CopyField } from "@/registry/ui/copy-field/component";
import {
  ColorPickerPanel,
  hsvaToHex,
  hsvaToOklchString,
  parseHex,
} from "@/registry/ui/color-picker/component";
import { MentionInput } from "@/registry/ui/mention-input/component";
import { fireEvent } from "@testing-library/react";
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
    expect(free.querySelectorAll("[data-slot='radio-dot']")).toHaveLength(1);
    await user.click(free);
    await user.keyboard("{ArrowDown}");
    const pro = screen.getByRole("radio", { name: "专业版" });
    expect(pro).toHaveAttribute("aria-checked", "true");
    expect(document.querySelectorAll("[data-slot='radio-dot']")).toHaveLength(1);
    expect(pro.querySelector("[data-slot='radio-dot']")).toBeInTheDocument();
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

describe("PasswordInput 密码强度输入", () => {
  it("输入时更新强度与规则清单，显隐按钮切换明文", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<PasswordInput aria-label="新密码" onValueChange={onValueChange} />);
    const input = screen.getByLabelText("新密码");
    expect(input).toHaveAttribute("type", "password");
    expect(screen.getByText("未输入")).toBeInTheDocument();

    await user.type(input, "abcdefgh");
    expect(screen.getByText("强度：弱")).toBeInTheDocument();
    expect(screen.getByText("至少 8 个字符").closest("li")).toHaveAttribute("data-passed", "true");

    await user.type(input, "A1!");
    expect(screen.getByText("强度：强")).toBeInTheDocument();
    expect(onValueChange).toHaveBeenLastCalledWith(
      "abcdefghA1!",
      expect.objectContaining({ level: 4, label: "强" })
    );

    const toggle = screen.getByRole("button", { name: "显示密码" });
    await user.click(toggle);
    expect(input).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "隐藏密码" })).toBeInTheDocument();
  });

  it("受控值与自定义规则", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const rules = [{ id: "len", label: "至少 4 位", test: (v: string) => v.length >= 4 }];
    render(
      <PasswordInput aria-label="口令" value="ab" rules={rules} onValueChange={onValueChange} />
    );
    const input = screen.getByLabelText("口令");
    await user.type(input, "c");
    expect(onValueChange).toHaveBeenCalledWith("abc", expect.objectContaining({ level: 1 }));
    expect(input).toHaveValue("ab");
    expect(getPasswordStrength("abcd", rules).level).toBe(4);
    expect(getPasswordStrength("").level).toBe(0);
  });
});

describe("FormattedInput 格式化输入", () => {
  it("手机号按 3-4-4 分组，回调原始值与展示值", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<FormattedInput aria-label="手机号" mode="phone" onValueChange={onValueChange} />);
    const input = screen.getByLabelText("手机号");
    await user.type(input, "13800138000");
    expect(input).toHaveValue("138 0013 8000");
    expect(onValueChange).toHaveBeenLastCalledWith("13800138000", "138 0013 8000");
    expect(input).toHaveAttribute("inputmode", "numeric");
    expect(screen.getByLabelText("区号")).toHaveValue("+86");
  });

  it("退格遇到分隔符时删掉前一位数字；字母被忽略", async () => {
    const user = userEvent.setup();
    render(<FormattedInput aria-label="卡号" mode="card" defaultValue="12345678" />);
    const input = screen.getByLabelText("卡号") as HTMLInputElement;
    expect(input).toHaveValue("1234 5678");
    input.focus();
    input.setSelectionRange(5, 5);
    await user.keyboard("{Backspace}");
    expect(input).toHaveValue("1235 678");
    expect(input.selectionStart).toBe(3);
    await user.type(input, "x");
    expect(input).toHaveValue("1235 678");
  });

  it("金额千分位与小数位、受控值", async () => {
    expect(sanitizeFormatted("currency", "00012a3.456")).toBe("123.45");
    expect(sanitizeFormatted("currency", ".5")).toBe("0.5");
    expect(formatValue("currency", "1234567.8")).toBe("1,234,567.8");
    const onValueChange = vi.fn();
    render(<FormattedInput aria-label="金额" mode="currency" value="1000" onValueChange={onValueChange} />);
    const input = screen.getByLabelText("金额");
    expect(input).toHaveValue("1,000");
    await userEvent.setup().type(input, "5");
    expect(onValueChange).toHaveBeenCalledWith("10005", "10,005");
    expect(input).toHaveValue("1,000");
  });
});

describe("Rating 星级评分", () => {
  it("方向键按半星步进、数字键直接给分、Home 清零", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Rating aria-label="评分" allowHalf defaultValue={3} sound={false} onValueChange={onValueChange} />);
    const slider = screen.getByRole("slider", { name: "评分" });
    expect(slider).toHaveAttribute("aria-valuetext", "3 星，满分 5 星");
    slider.focus();
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith(3.5);
    expect(slider).toHaveAttribute("aria-valuenow", "3.5");
    await user.keyboard("5");
    expect(onValueChange).toHaveBeenLastCalledWith(5);
    await user.keyboard("{Home}");
    expect(onValueChange).toHaveBeenLastCalledWith(0);
  });

  it("只读与受控：不改变分值", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(<Rating aria-label="评分" value={2} readOnly sound={false} onValueChange={onValueChange} />);
    const slider = screen.getByRole("slider", { name: "评分" });
    slider.focus();
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(slider).toHaveAttribute("aria-readonly", "true");
    rerender(<Rating aria-label="评分" value={2} sound={false} onValueChange={onValueChange} />);
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenCalledWith(3);
    expect(slider).toHaveAttribute("aria-valuenow", "2");
  });
});

describe("CopyField 复制密钥条", () => {
  it("脱敏切换与复制回调", async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn();
    render(<CopyField label="令牌" value="abcd1234efgh5678" maskable onCopy={onCopy} sound={false} />);
    expect(screen.queryByText("abcd1234efgh5678")).not.toBeInTheDocument();
    expect(screen.getByText(/^abcd•+5678$/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "显示令牌" }));
    expect(screen.getByText("abcd1234efgh5678")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "复制令牌" }));
    expect(onCopy).toHaveBeenCalledWith("abcd1234efgh5678", expect.any(Boolean));
    expect(screen.getByRole("status")).not.toBeEmptyDOMElement();
  });
});

describe("ColorPickerPanel 调色面板", () => {
  it("色值换算", () => {
    const red = parseHex("#ff0000")!;
    expect(hsvaToHex(red)).toBe("#FF0000");
    expect(hsvaToOklchString(red)).toBe("oklch(62.8% 0.258 29.2)");
    expect(hsvaToHex({ ...red, a: 0.5 })).toBe("#FF000080");
    expect(parseHex("#abc")).not.toBeNull();
    expect(parseHex("nope")).toBeNull();
  });

  it("键盘调整色相并回调；输入 HEX 后提交", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<ColorPickerPanel defaultValue="#FF0000" onValueChange={onValueChange} />);
    const hue = screen.getByRole("slider", { name: "色相" });
    hue.focus();
    await user.keyboard("{End}");
    expect(onValueChange).toHaveBeenLastCalledWith(
      expect.stringMatching(/^#FF00/),
      expect.objectContaining({ oklch: expect.stringContaining("oklch(") })
    );
    const text = screen.getByLabelText("色值");
    await user.clear(text);
    await user.type(text, "#00FF00{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("#00FF00", expect.anything());
    expect(screen.getByRole("slider", { name: "透明度" })).toHaveAttribute("aria-valuenow", "100");
  });
});

describe("MentionInput 提及输入框", () => {
  const triggers = [
    {
      char: "@",
      label: "成员",
      items: [
        { id: "chen", label: "陈一舟" },
        { id: "lin", label: "林知夏" },
      ],
    },
  ];

  it("@ 弹出候选，方向键与回车选中，输出提及实体", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<MentionInput aria-label="评论" triggers={triggers} onValueChange={onValueChange} />);
    const box = screen.getByRole("combobox", { name: "评论" });
    await user.type(box, "请 @");
    expect(await screen.findByRole("listbox", { name: "成员" })).toBeInTheDocument();
    expect(box).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{ArrowDown}");
    expect(box.getAttribute("aria-activedescendant")).toMatch(/lin$/);
    await user.keyboard("{Enter}");
    expect(box).toHaveValue("请 @林知夏 ");
    expect(onValueChange).toHaveBeenLastCalledWith("请 @林知夏 ", [
      { id: "lin", label: "林知夏", trigger: "@", start: 2, end: 6 },
    ]);
    expect(box).toHaveFocus();
  });

  it("输入法组字中的回车不选中也不提交", async () => {
    const onSubmit = vi.fn();
    render(<MentionInput aria-label="评论" triggers={triggers} onSubmit={onSubmit} />);
    const box = screen.getByRole("combobox", { name: "评论" });
    fireEvent.change(box, { target: { value: "你好", selectionStart: 2 } });
    fireEvent.keyDown(box, { key: "Enter", keyCode: 229 });
    fireEvent.keyDown(box, { key: "Enter", isComposing: true });
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.keyDown(box, { key: "Enter" });
    expect(onSubmit).toHaveBeenCalledWith("你好", []);
  });
});
