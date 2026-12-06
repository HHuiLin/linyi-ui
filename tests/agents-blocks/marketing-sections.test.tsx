import * as React from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { NavbarBlock } from "@/registry/blocks/navbar-block/component";
import { FaqSection } from "@/registry/blocks/faq-section/component";
import { StatsSection } from "@/registry/blocks/stats-section/component";
import { MotionConfig } from "motion/react";
import { StepsSection } from "@/registry/blocks/steps-section/component";
import { IntegrationsSection } from "@/registry/blocks/integrations-section/component";
import { TeamSection } from "@/registry/blocks/team-section/component";
import { NewsletterSection } from "@/registry/blocks/newsletter-section/component";
import { ContactSection } from "@/registry/blocks/contact-section/component";
import { SecuritySection } from "@/registry/blocks/security-section/component";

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

/** 分节通则第 2 条：根节点、容器、标题区写法统一 */
function expectSectionChrome(container: HTMLElement) {
  const root = container.firstElementChild as HTMLElement;
  expect(root.tagName).toBe("SECTION");
  expect(root.className).toContain("@container");
  const heading = within(root).getByRole("heading", { level: 2 });
  expect(heading.className).toContain("text-balance text-2xl font-semibold tracking-tight text-fg @2xl:text-3xl");
  const header = heading.closest("header")!;
  expect(header.querySelector("p")!.className).toContain("font-mono-num text-[11px] text-fg-muted");
}

describe("FaqSection 常见问题分节", () => {
  const items = [
    { id: "1", question: "怎么退款？", answer: "七天内可退", category: "billing" },
    { id: "2", question: "支持团队吗？", answer: "支持席位", category: "team" },
  ];
  const categories = [
    { id: "billing", label: "付款" },
    { id: "team", label: "团队" },
  ];

  it("搜索只留下匹配的问题", async () => {
    const user = userEvent.setup();
    render(<FaqSection items={items} categories={categories} />);
    await user.type(screen.getByRole("searchbox", { name: "搜索问题" }), "退款");
    expect(screen.getByRole("button", { name: "怎么退款？" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "支持团队吗？" })).toBeNull();
  });

  it("没有结果时给出联系入口", async () => {
    const user = userEvent.setup();
    render(<FaqSection items={items} contact={{ label: "联系我们", href: "#contact" }} />);
    await user.type(screen.getByRole("searchbox", { name: "搜索问题" }), "发票抬头");
    expect(screen.getByText("没有找到相关问题")).toBeVisible();
    expect(screen.getAllByRole("link", { name: "联系我们" })[0]).toHaveAttribute("href", "#contact");
  });

  it("切类别只看这一类，展开一条时其余收起", async () => {
    const user = userEvent.setup();
    render(<FaqSection items={items} categories={categories} defaultOpenId={null} />);
    await user.click(screen.getByRole("button", { name: "怎么退款？" }));
    expect(screen.getByRole("button", { name: "怎么退款？" })).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("button", { name: "支持团队吗？" }));
    expect(screen.getByRole("button", { name: "怎么退款？" })).toHaveAttribute("aria-expanded", "false");
    await user.click(screen.getByRole("tab", { name: "团队" }));
    expect(screen.queryByRole("button", { name: "怎么退款？" })).toBeNull();
  });

  it("什么都不传时用示例问题，标题区按分节通则", () => {
    const { container } = render(<FaqSection eyebrow="常见问题" title="购买前常问的事" description="说明" />);
    expect(screen.getAllByRole("button").length).toBeGreaterThan(3);
    expectSectionChrome(container);
  });
});

describe("StatsSection 数据统计分节", () => {
  const items = [
    { id: "teams", value: 3218, label: "在用团队", trend: [1, 3, 2, 5] },
    { id: "uptime", value: 99.98, decimals: 2, suffix: "%", label: "近一年可用性" },
  ];

  it("指标按 dl 输出，读屏拿到最终值，走势线有名字", () => {
    render(<StatsSection items={items} asOf="2026-11-30" />);
    expect(screen.getByText("在用团队").closest("dt")).not.toBeNull();
    const finals = [...document.querySelectorAll('[data-slot="stat-final"]')].map((el) => el.textContent);
    expect(finals).toEqual(["3,218", "99.98%"]);
    expect(document.querySelector('[data-slot="stat-final"]')).toHaveClass("sr-only");
    expect(screen.getByRole("img", { name: "在用团队走势" })).toBeInTheDocument();
    expect(screen.queryByRole("img", { name: "近一年可用性走势" })).toBeNull();
    expect(screen.getByText("数据截至 2026-11-30")).toBeVisible();
  });

  it("减弱动效时直接显示最终值", () => {
    render(
      <MotionConfig reducedMotion="always">
        <StatsSection items={items} />
      </MotionConfig>
    );
    const shown = [...document.querySelectorAll('[data-slot="stat-value"] [aria-hidden="true"]')].map((el) => el.textContent).join("");
    expect(shown).toContain("3,218");
  });

  it("没有减弱动效时从 0 开始滚", () => {
    render(<StatsSection items={items} />);
    const shown = [...document.querySelectorAll('[data-slot="stat-value"] [aria-hidden="true"]')].map((el) => el.textContent).join("|");
    expect(shown).not.toContain("3,218");
  });

  it("什么都不传时用示例指标，标题区按分节通则", () => {
    const { container } = render(<StatsSection eyebrow="数据" title="标题" description="说明" />);
    expect(container.querySelectorAll("dt").length).toBeGreaterThanOrEqual(3);
    expectSectionChrome(container);
  });
});

describe("StepsSection 使用步骤分节", () => {
  const steps = [
    { id: "a", title: "安装", description: "一行命令", panel: <div>面板一</div> },
    { id: "b", title: "配置", description: "改主题", panel: <div>面板二</div> },
    { id: "c", title: "上线", description: "部署", panel: <div>面板三</div> },
  ];

  it("方向键切换步骤，面板和进度跟着变，并回调", async () => {
    const user = userEvent.setup();
    const onStepChange = vi.fn();
    render(<StepsSection steps={steps} onStepChange={onStepChange} />);
    expect(screen.getByRole("tablist")).toHaveAttribute("aria-orientation", "vertical");
    screen.getByRole("tab", { name: /第 1 步/ }).focus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("tab", { name: /第 2 步/ })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: /第 2 步/ })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("面板二");
    expect(onStepChange).toHaveBeenCalledWith("b");
    await user.keyboard("{End}");
    expect(document.querySelector("[data-progress]")).toHaveAttribute("data-progress", "1");
    await user.keyboard("{Home}");
    expect(document.querySelector("[data-progress]")).toHaveAttribute("data-progress", "0");
  });

  it("点击步骤切换面板", async () => {
    const user = userEvent.setup();
    render(<StepsSection steps={steps} />);
    await user.click(screen.getByRole("tab", { name: /上线/ }));
    expect(screen.getByRole("tabpanel")).toHaveTextContent("面板三");
  });

  it("什么都不传时用示例步骤，标题区按分节通则", () => {
    const { container } = render(<StepsSection eyebrow="上手" title="标题" description="说明" />);
    expect(screen.getAllByRole("tab").length).toBeGreaterThanOrEqual(3);
    expectSectionChrome(container);
  });
});

describe("IntegrationsSection 集成分节", () => {
  const items = [
    { id: "a", name: "云栖存储", category: "data", description: "同步文件", icon: <span /> },
    { id: "b", name: "北冥消息", category: "chat", description: "推送通知", icon: <span /> },
  ];
  const categories = [
    { id: "data", label: "数据" },
    { id: "chat", label: "消息" },
  ];

  it("按类别和名字筛选，没有匹配时提示，申请接入始终在最后", async () => {
    const user = userEvent.setup();
    render(<IntegrationsSection items={items} categories={categories} requestAction={{ label: "申请接入", href: "#req" }} />);
    await user.click(screen.getByRole("tab", { name: "消息" }));
    expect(screen.queryByRole("button", { name: "云栖存储" })).toBeNull();
    expect(screen.getByRole("button", { name: "北冥消息" })).toHaveAccessibleDescription("推送通知");
    const tiles = screen.getAllByRole("listitem");
    expect(within(tiles[tiles.length - 1]).getByRole("link", { name: "申请接入" })).toHaveAttribute("href", "#req");
    await user.click(screen.getByRole("tab", { name: "全部" }));
    await user.type(screen.getByRole("searchbox", { name: "搜索集成" }), "不存在");
    expect(screen.getByText("没有匹配的集成")).toBeVisible();
    expect(screen.getAllByRole("link", { name: "申请接入" }).length).toBeGreaterThan(0);
  });

  it("触屏点按翻出说明", async () => {
    const user = userEvent.setup();
    render(<IntegrationsSection items={items} categories={categories} />);
    const tile = screen.getByRole("button", { name: "云栖存储" });
    expect(tile).toHaveAttribute("data-open", "false");
    await user.click(tile);
    expect(tile).toHaveAttribute("data-open", "true");
    await user.click(tile);
    expect(tile).toHaveAttribute("data-open", "false");
  });

  it("什么都不传时用示例集成，标题区按分节通则", () => {
    const { container } = render(<IntegrationsSection eyebrow="集成" title="标题" description="说明" />);
    expect(screen.getAllByRole("listitem").length).toBeGreaterThan(6);
    expectSectionChrome(container);
  });
});

describe("TeamSection 团队分节", () => {
  const members = [
    { id: "1", name: "林青", role: "设计负责人", department: "design", bio: "做界面", links: [{ label: "主页", href: "#a" }] },
    { id: "2", name: "周远", role: "工程师", department: "eng" },
  ];
  const departments = [
    { id: "design", label: "设计" },
    { id: "eng", label: "工程" },
    { id: "ops", label: "运营" },
  ];

  it("按部门筛选，空部门有提示，头像回退到首字", async () => {
    const user = userEvent.setup();
    render(<TeamSection members={members} departments={departments} />);
    expect(screen.getByText("林", { selector: '[data-slot="avatar-fallback"]' })).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "工程" }));
    expect(screen.queryByRole("article", { name: "林青" })).toBeNull();
    expect(screen.getByRole("article", { name: "周远" })).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "运营" }));
    expect(screen.getByText("这个部门还没有成员")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "查看全部" }));
    expect(screen.getByRole("tab", { name: "全部" })).toHaveAttribute("aria-selected", "true");
  });

  it("点按卡片显示简介和链接，键盘用简介按钮展开", async () => {
    const user = userEvent.setup();
    render(<TeamSection members={members} />);
    const card = screen.getByRole("article", { name: "林青" });
    expect(card).toHaveAttribute("data-open", "false");
    await user.click(card);
    expect(card).toHaveAttribute("data-open", "true");
    expect(within(card).getByRole("link", { name: "主页" })).toHaveAttribute("href", "#a");
    const toggle = within(card).getByRole("button", { name: "林青的简介" });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    toggle.focus();
    await user.keyboard("{Enter}");
    expect(card).toHaveAttribute("data-open", "false");
  });

  it("简介收起时不占高度，展开只撑高当前卡片", () => {
    render(<TeamSection members={members} />);
    const card = screen.getByRole("article", { name: "林青" });
    const toggle = within(card).getByRole("button", { name: "林青的简介" });
    const detail = document.getElementById(toggle.getAttribute("aria-controls")!)!;
    expect(detail).toHaveClass("grid", "grid-rows-[0fr]", "group-data-[open=true]/member:grid-rows-[1fr]");
    expect(detail.firstElementChild).toHaveClass("overflow-hidden", "min-h-0");
    expect(card.parentElement).toHaveClass("items-start");
  });

  it("什么都不传时用示例成员，标题区按分节通则", () => {
    const { container } = render(<TeamSection eyebrow="团队" title="标题" description="说明" />);
    expect(screen.getAllByRole("article").length).toBeGreaterThanOrEqual(4);
    expectSectionChrome(container);
  });
});

describe("NewsletterSection 订阅分节", () => {
  it("格式不对或没勾同意时不提交，焦点到出错字段", async () => {
    const user = userEvent.setup();
    const onSubscribe = vi.fn().mockResolvedValue(undefined);
    render(<NewsletterSection onSubscribe={onSubscribe} />);
    const email = screen.getByRole("textbox", { name: "邮箱" });
    await user.type(email, "abc");
    await user.click(screen.getByRole("button", { name: "订阅" }));
    expect(screen.getByText("邮箱格式不对")).toBeVisible();
    expect(email).toHaveFocus();
    await user.clear(email);
    await user.type(email, "a@b.cn");
    await user.click(screen.getByRole("button", { name: "订阅" }));
    expect(screen.queryByText("邮箱格式不对")).toBeNull();
    expect(screen.getByText("请先勾选同意")).toBeVisible();
    expect(onSubscribe).not.toHaveBeenCalled();
  });

  it("提交中连点只发一次，成功后显示确认，可以换个邮箱", async () => {
    const user = userEvent.setup();
    let resolve!: () => void;
    const onSubscribe = vi.fn(() => new Promise<void>((r) => { resolve = r; }));
    render(<NewsletterSection onSubscribe={onSubscribe} />);
    await user.type(screen.getByRole("textbox", { name: "邮箱" }), "a@b.cn");
    await user.click(screen.getByRole("checkbox"));
    const submit = screen.getByRole("button", { name: "订阅" });
    await user.click(submit);
    await user.click(submit);
    expect(onSubscribe).toHaveBeenCalledTimes(1);
    expect(onSubscribe).toHaveBeenCalledWith("a@b.cn");
    expect(submit).toHaveAttribute("aria-busy", "true");
    await act(async () => resolve());
    expect(screen.getByRole("status")).toHaveTextContent("确认邮件已发到 a@b.cn");
    await user.click(screen.getByRole("button", { name: "换个邮箱" }));
    expect(screen.getByRole("textbox", { name: "邮箱" })).toHaveValue("");
  });

  it("失败时提示并保留邮箱", async () => {
    const user = userEvent.setup();
    render(<NewsletterSection requireConsent={false} onSubscribe={() => Promise.reject(new Error("x"))} />);
    await user.type(screen.getByRole("textbox", { name: "邮箱" }), "a@b.cn{Enter}");
    expect(await screen.findByRole("alert")).toHaveTextContent("没订阅上，稍后再试一次。");
    expect(screen.getByRole("textbox", { name: "邮箱" })).toHaveValue("a@b.cn");
  });

  it("不传回调时按演示处理，标题区按分节通则", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true, toFake: ["setTimeout", "clearTimeout"] });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const { container } = render(<NewsletterSection eyebrow="订阅" title="标题" description="说明" requireConsent={false} />);
    expectSectionChrome(container);
    await user.type(screen.getByRole("textbox", { name: "邮箱" }), "a@b.cn{Enter}");
    await act(async () => {
      vi.advanceTimersByTime(700);
    });
    expect(screen.getByRole("status")).toHaveTextContent("a@b.cn");
    vi.useRealTimers();
  });
});

describe("ContactSection 联系分节", () => {
  const topics = [{ value: "sales", label: "购买咨询" }];

  it("空着提交逐项提示，焦点到第一个出错字段", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<ContactSection channels={[]} topics={topics} onSubmit={onSubmit} />);
    await user.click(screen.getByRole("button", { name: "发送" }));
    expect(screen.getByText("请填写称呼")).toBeVisible();
    expect(screen.getByText("请填写邮箱")).toBeVisible();
    expect(screen.getByText("请选择主题")).toBeVisible();
    expect(screen.getByText("请填写内容")).toBeVisible();
    expect(screen.getByRole("textbox", { name: "称呼" })).toHaveFocus();
    expect(screen.getByRole("textbox", { name: "称呼" })).toHaveAttribute("aria-invalid", "true");
    await user.type(screen.getByRole("textbox", { name: "称呼" }), "林青");
    await user.type(screen.getByRole("textbox", { name: "邮箱" }), "abc");
    await user.type(screen.getByRole("textbox", { name: "内容" }), "太短");
    await user.click(screen.getByRole("button", { name: "发送" }));
    expect(screen.getByText("邮箱格式不对")).toBeVisible();
    expect(screen.getByText("内容至少 10 个字")).toBeVisible();
    expect(screen.getByRole("textbox", { name: "邮箱" })).toHaveFocus();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("填好后只提交一次并带上载荷，成功后清空", async () => {
    const user = userEvent.setup();
    let resolve!: () => void;
    const onSubmit = vi.fn(() => new Promise<void>((r) => { resolve = r; }));
    render(<ContactSection channels={[]} topics={topics} responseTime="一个工作日" onSubmit={onSubmit} />);
    await user.type(screen.getByRole("textbox", { name: "称呼" }), "林青");
    await user.type(screen.getByRole("textbox", { name: "邮箱" }), "a@b.cn");
    await user.selectOptions(screen.getByRole("combobox", { name: "主题" }), "sales");
    await user.type(screen.getByRole("textbox", { name: "内容" }), "想了解团队席位的价格");
    const send = screen.getByRole("button", { name: "发送" });
    await user.click(send);
    await user.click(send);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({ name: "林青", email: "a@b.cn", topic: "sales", message: "想了解团队席位的价格" });
    expect(send).toHaveAttribute("aria-busy", "true");
    await act(async () => resolve());
    expect(screen.getByRole("status")).toHaveTextContent("收到了，一个工作日内回复你。");
    expect(screen.getByRole("textbox", { name: "称呼" })).toHaveValue("");
  });

  it("失败时提示并保留内容", async () => {
    const user = userEvent.setup();
    render(<ContactSection channels={[]} topics={topics} onSubmit={() => Promise.reject(new Error("x"))} />);
    await user.type(screen.getByRole("textbox", { name: "称呼" }), "林青");
    await user.type(screen.getByRole("textbox", { name: "邮箱" }), "a@b.cn");
    await user.selectOptions(screen.getByRole("combobox", { name: "主题" }), "sales");
    await user.type(screen.getByRole("textbox", { name: "内容" }), "想了解团队席位的价格");
    await user.click(screen.getByRole("button", { name: "发送" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("没发出去，稍后再试一次。");
    expect(screen.getByRole("textbox", { name: "内容" })).toHaveValue("想了解团队席位的价格");
  });

  it("联系方式有链接时整行可点，标题区按分节通则", () => {
    const { container } = render(<ContactSection eyebrow="联系" title="标题" description="说明" />);
    expectSectionChrome(container);
    expect(screen.getAllByRole("link").length).toBeGreaterThan(0);
  });
});

describe("SecuritySection 安全与信任分节", () => {
  it("措施成列表，白皮书可下载", () => {
    render(
      <SecuritySection
        measures={[{ id: "enc", title: "传输与存储加密", description: "说明", icon: <span /> }]}
        status={null}
        document={{ label: "下载安全白皮书", href: "/w.pdf", meta: "PDF · 1.2 MB" }}
      />
    );
    expect(within(screen.getByRole("list")).getByText("传输与存储加密")).toBeVisible();
    const link = screen.getByRole("link", { name: /下载安全白皮书/ });
    expect(link).toHaveAttribute("href", "/w.pdf");
    expect(link).toHaveAttribute("download");
  });

  it("默认带近 90 天服务状态，标题区按分节通则", () => {
    const { container } = render(<SecuritySection eyebrow="安全" title="标题" description="说明" />);
    expectSectionChrome(container);
    expect(container.querySelector('[data-slot="security-status"]')).not.toBeNull();
  });

  it("演示不写具体认证名", async () => {
    const { SecuritySectionDemo } = await import("@/registry/blocks/security-section/demo");
    const { container } = render(<SecuritySectionDemo />);
    expect(container.textContent).not.toMatch(/SOC ?2|ISO ?27001|GDPR|HIPAA|PCI|等保/);
  });
});

void act;

describe("营销分节默认不带辅助文字", () => {
  const sections: Array<[string, React.ReactElement]> = [
    ["faq", <FaqSection key="faq" />],
    ["stats", <StatsSection key="stats" />],
    ["steps", <StepsSection key="steps" />],
    ["integrations", <IntegrationsSection key="integrations" />],
    ["team", <TeamSection key="team" />],
    ["newsletter", <NewsletterSection key="newsletter" />],
    ["contact", <ContactSection key="contact" />],
    ["security", <SecuritySection key="security" />],
  ];

  it.each(sections)("%s 什么都不传时标题区只有标题", (_name, element) => {
    const { container } = render(element);
    const header = container.querySelector("section > div header")!;
    expect(header.querySelector("h2")).not.toBeNull();
    expect(header.querySelectorAll("p")).toHaveLength(0);
  });

  it("常见问题不加编号，也不在链接前加引导句", () => {
    const { container } = render(<FaqSection />);
    expect(container.textContent).not.toMatch(/0\d|还有别的问题/);
    expect(screen.getByRole("link", { name: "写信给我们" })).toBeInTheDocument();
  });

  it("步骤序号只给读屏，页面上靠顺序和进度线表达", () => {
    render(<StepsSection />);
    const tab = screen.getAllByRole("tab")[0];
    expect(tab).toHaveAccessibleName(/^第 1 步/);
    expect(within(tab).getByText("第 1 步")).toHaveClass("sr-only");
  });

  it("「申请接入」格只有名字，不加引导句", () => {
    const { container } = render(<IntegrationsSection />);
    expect(screen.getByRole("link", { name: /申请接入/ })).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/告诉我们/);
  });

  it("成员卡不再重复部门标签", () => {
    render(<TeamSection />);
    const card = screen.getByRole("article", { name: "林青" });
    expect(within(card).queryByText("设计")).toBeNull();
  });
});

describe("阶段 25 整支复查修复", () => {
  it("导航抽屉里点了链接，抽屉关上", async () => {
    const user = userEvent.setup();
    render(<NavbarBlock brand="云栖" items={[{ id: "price", label: "定价", href: "#price" }]} />);
    await user.click(screen.getByRole("button", { name: "打开导航" }));
    const drawer = await screen.findByRole("dialog", { name: "导航" });
    await user.click(within(drawer).getByRole("link", { name: "定价" }));
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "导航" })).toBeNull());
  });

  it("成员简介只按展开状态显示，收起时里面的链接不能聚焦", async () => {
    const user = userEvent.setup();
    render(<TeamSection members={[{ id: "1", name: "林青", role: "设计", department: "design", bio: "做界面", links: [{ label: "主页", href: "#a" }] }]} departments={[]} />);
    const card = screen.getByRole("article", { name: "林青" });
    const toggle = within(card).getByRole("button", { name: "林青的简介" });
    const detail = document.getElementById(toggle.getAttribute("aria-controls")!)!;
    expect(detail.className).not.toMatch(/group-hover|group-focus-within/);
    expect(detail.firstElementChild).toHaveAttribute("inert");
    toggle.focus();
    await user.keyboard("{Enter}");
    expect(detail.firstElementChild).not.toHaveAttribute("inert");
    await user.tab();
    expect(within(card).getByRole("link", { name: "主页" })).toHaveFocus();
    toggle.focus();
    await user.keyboard("{Enter}");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(detail.firstElementChild).toHaveAttribute("inert");
  });

  it("白皮书链接是页内锚点时不加 download", () => {
    render(<SecuritySection />);
    const link = screen.getByRole("link", { name: /白皮书/ });
    expect(link.getAttribute("href")).toMatch(/^#/);
    expect(link).not.toHaveAttribute("download");
  });

  it("订阅成功后只显示确认信息和「换个邮箱」，不加写死的说明", async () => {
    const user = userEvent.setup();
    render(<NewsletterSection requireConsent={false} onSubscribe={() => Promise.resolve()} />);
    await user.type(screen.getByRole("textbox", { name: "邮箱" }), "a@b.co");
    await user.click(screen.getByRole("button", { name: "订阅" }));
    const status = await screen.findByRole("status");
    expect(status.textContent).not.toMatch(/下周|点开里面的链接/);
  });

  it("步骤进度线对准序号圆圈的中心", () => {
    const { container } = render(<StepsSection />);
    const rail = container.querySelector('[data-progress]')!.parentElement!;
    expect(rail).toHaveClass("left-[23px]");
  });
});

describe("阶段 25 次要问题修复", () => {
  const fillContact = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.type(screen.getByLabelText("称呼"), "林");
    await user.type(screen.getByLabelText("邮箱"), "a@b.co");
    await user.selectOptions(screen.getByLabelText("主题"), "sales");
    await user.type(screen.getByLabelText("内容"), "想了解团队版的授权方式");
  };

  it("回复时间为空时，成功提示不拼出半句话", async () => {
    const user = userEvent.setup();
    render(<ContactSection responseTime="" onSubmit={() => Promise.resolve()} />);
    await fillContact(user);
    await user.click(screen.getByRole("button", { name: "发送" }));
    const status = await screen.findByRole("status");
    expect(status).toHaveTextContent("收到了。");
    expect(status.textContent).not.toMatch(/内回复/);
  });

  it("联系表单的错误句在别处输入时不重新挂载", async () => {
    const user = userEvent.setup();
    render(<ContactSection />);
    await user.click(screen.getByRole("button", { name: "发送" }));
    const nameError = screen.getByText("请填写称呼");
    await user.type(screen.getByLabelText("邮箱"), "a");
    expect(screen.getByText("请填写称呼")).toBe(nameError);
  });

  it("提交成功后焦点落在确认信息上", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<NewsletterSection requireConsent={false} onSubscribe={() => Promise.resolve()} />);
    await user.type(screen.getByRole("textbox", { name: "邮箱" }), "a@b.co{Enter}");
    expect(await screen.findByRole("status")).toHaveFocus();
    unmount();
    render(<ContactSection onSubmit={() => Promise.resolve()} />);
    await fillContact(user);
    await user.click(screen.getByRole("button", { name: "发送" }));
    expect(await screen.findByRole("status")).toHaveFocus();
  });

  it("点「换个邮箱」后焦点立即回到邮箱框", async () => {
    const user = userEvent.setup();
    render(<NewsletterSection requireConsent={false} onSubscribe={() => Promise.resolve()} />);
    await user.type(screen.getByRole("textbox", { name: "邮箱" }), "a@b.co{Enter}");
    await user.click(await screen.findByRole("button", { name: "换个邮箱" }));
    expect(screen.getByRole("textbox", { name: "邮箱" })).toHaveFocus();
  });

  it("空状态的按钮点完后焦点不丢", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<IntegrationsSection />);
    await user.type(screen.getByRole("searchbox"), "不存在的集成");
    await user.click(screen.getByRole("button", { name: "清空筛选" }));
    expect(screen.getByRole("searchbox")).toHaveFocus();
    unmount();
    render(
      <TeamSection
        members={[{ id: "1", name: "林青", role: "设计", department: "design" }]}
        departments={[
          { id: "design", label: "设计" },
          { id: "ops", label: "运营" },
        ]}
      />
    );
    await user.click(screen.getByRole("tab", { name: "运营" }));
    await user.click(screen.getByRole("button", { name: "查看全部" }));
    expect(screen.getByRole("tab", { name: "全部" })).toHaveFocus();
  });

  it("分节标题降为 h3 时，卡片里的小标题跟着降为 h4", () => {
    render(
      <>
        <TeamSection headingAs="h3" />
        <SecuritySection headingAs="h3" />
      </>
    );
    expect(screen.getByRole("heading", { level: 4, name: "林青" })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(2);
  });

  it("集成方格的展开状态写在 aria-expanded 上，聚焦不再自动翻开", async () => {
    const user = userEvent.setup();
    render(<IntegrationsSection />);
    const tile = screen.getAllByRole("button", { expanded: false })[0];
    const desc = document.getElementById(tile.getAttribute("aria-controls")!)!;
    expect(desc.className).not.toMatch(/focus-visible/);
    await user.click(tile);
    expect(tile).toHaveAttribute("aria-expanded", "true");
  });

  it.each([
    ["faq", () => render(<FaqSection />)],
    ["integrations", () => render(<IntegrationsSection />)],
    ["team", () => render(<TeamSection />)],
  ])("%s 的筛选面板以当前标签命名", (_name, renderIt) => {
    renderIt();
    const selected = screen.getByRole("tab", { selected: true });
    expect(screen.getByRole("tabpanel")).toHaveAttribute("aria-labelledby", selected.id);
    expect(selected.id).not.toBe("");
  });

  it("成员的两个链接地址相同时不报重复 key", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <TeamSection
        departments={[]}
        members={[{ id: "1", name: "林青", role: "设计", department: "d", bio: "做界面", links: [{ label: "作品", href: "#a" }, { label: "主页", href: "#a" }] }]}
      />
    );
    expect(spy.mock.calls.flat().join(" ")).not.toMatch(/same key/);
    spy.mockRestore();
  });

  it("常见问题能搜到写成元素的答案里的文字", async () => {
    const user = userEvent.setup();
    render(
      <FaqSection
        categories={[]}
        items={[
          { id: "a", category: "x", question: "怎么退款？", answer: <p>在账单页提交<strong>退款申请</strong>即可</p> },
          { id: "b", category: "x", question: "怎么开票？", answer: "填写抬头" },
        ]}
      />
    );
    await user.type(screen.getByRole("searchbox"), "退款申请");
    expect(screen.getByText("怎么退款？")).toBeInTheDocument();
    expect(screen.queryByText("怎么开票？")).toBeNull();
  });

  it("滚动容器晚于导航栏出现时，出现后改为跟着容器收窄", async () => {
    const user = userEvent.setup();
    const Harness = () => {
      const ref = React.useRef<HTMLDivElement>(null);
      const [show, setShow] = React.useState(false);
      return (
        <>
          <button type="button" onClick={() => setShow(true)}>显示</button>
          <NavbarBlock brand="云栖" items={[]} scrollContainer={ref} />
          {show && <div ref={ref} data-testid="late" />}
        </>
      );
    };
    render(<Harness />);
    const header = document.querySelector('[data-slot="navbar-block"]')!;
    Object.defineProperty(window, "scrollY", { value: 100, configurable: true });
    fireEvent.scroll(window);
    expect(header).toHaveAttribute("data-condensed", "false");
    Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
    await user.click(screen.getByRole("button", { name: "显示" }));
    const late = screen.getByTestId("late");
    late.scrollTop = 100;
    fireEvent.scroll(late);
    expect(header).toHaveAttribute("data-condensed", "true");
  });
});
