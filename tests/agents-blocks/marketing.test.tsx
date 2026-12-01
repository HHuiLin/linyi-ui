import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HeroShowcaseScroll } from "@/registry/blocks/hero-showcase-scroll/component";
import { HeroInteractiveTerminal, type TerminalTab } from "@/registry/blocks/hero-interactive-terminal/component";
import { LogoMarqueeWall } from "@/registry/blocks/logo-marquee-wall/component";
import { FeatureScrollStory, type StoryFeature } from "@/registry/blocks/feature-scroll-story/component";
import {
  ComparisonTableBlock,
  type ComparisonGroup,
  type ComparisonPlan,
} from "@/registry/blocks/comparison-table-block/component";
import { CtaAmbientBanner } from "@/registry/blocks/cta-ambient-banner/component";
import { SiteFooterMatrix } from "@/registry/blocks/site-footer-matrix/component";

afterEach(() => {
  vi.useRealTimers();
});

describe("HeroShowcaseScroll 视差舞台首屏", () => {
  it("标题与按钮首帧可见，舞台内容与回调可替换", async () => {
    const user = userEvent.setup();
    const onPrimary = vi.fn();
    render(
      <HeroShowcaseScroll
        title="发布面板"
        primaryAction={{ label: "开始使用", onClick: onPrimary }}
        secondaryAction={{ label: "查看文档", href: "#docs" }}
        stageLabel="面板预览"
      >
        <p>舞台内容</p>
      </HeroShowcaseScroll>
    );
    expect(screen.getByRole("heading", { level: 1, name: "发布面板" })).toBeVisible();
    expect(screen.getByRole("link", { name: "查看文档" })).toHaveAttribute("href", "#docs");
    expect(screen.getByRole("figure", { name: "面板预览" })).toContainElement(screen.getByText("舞台内容"));
    await user.click(screen.getByRole("button", { name: "开始使用" }));
    expect(onPrimary).toHaveBeenCalledTimes(1);
  });
});

const TABS: TerminalTab[] = [
  {
    id: "install",
    label: "安装",
    steps: [
      { id: "a", command: "npm i one", output: ["一"] },
      { id: "b", command: "npm i two", output: ["二"] },
      { id: "c", command: "npm i three", output: ["三"] },
    ],
  },
  { id: "run", label: "运行", steps: [{ id: "d", command: "npm run dev" }] },
];

describe("HeroInteractiveTerminal 命令行交互首屏", () => {
  it("按间隔逐条点亮，点击某一步后停止自动播放", () => {
    vi.useFakeTimers();
    render(<HeroInteractiveTerminal title="终端" tabs={TABS} stepInterval={500} />);
    const panel = screen.getByRole("tabpanel");
    const current = () => panel.querySelector('[aria-current="step"]')?.textContent ?? "";
    expect(current()).toContain("npm i one");
    expect(screen.queryByText("二")).not.toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(current()).toContain("npm i two");
    expect(screen.getByText("二")).toBeInTheDocument();

    fireEvent.click(within(panel).getByText("npm i one"));
    expect(current()).toContain("npm i one");
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(current()).toContain("npm i one");

    fireEvent.click(screen.getByRole("button", { name: "重新播放" }));
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(current()).toContain("npm i three");
  });

  it("方向键切换标签，受控模式只回调", () => {
    const onTabChange = vi.fn();
    render(<HeroInteractiveTerminal title="终端" tabs={TABS} activeTab="install" onTabChange={onTabChange} />);
    const first = screen.getByRole("tab", { name: /安装/ });
    expect(first).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(onTabChange).toHaveBeenCalledWith("run");
    expect(first).toHaveAttribute("aria-selected", "true");
  });

  it("复制命令后回调并播报结果", async () => {
    const exec = vi.fn(() => true);
    Object.defineProperty(document, "execCommand", { value: exec, configurable: true });
    const onCopy = vi.fn();
    render(<HeroInteractiveTerminal title="终端" tabs={TABS} autoPlay={false} onCopy={onCopy} />);
    fireEvent.click(screen.getByRole("button", { name: "复制命令：npm i two" }));
    await screen.findByText("已复制：npm i two");
    expect(onCopy).toHaveBeenCalledWith(expect.objectContaining({ tabId: "install", ok: true }));
    expect(onCopy.mock.calls[0][0].step.id).toBe("b");
  });
});

describe("LogoMarqueeWall 双轨标识与指标带", () => {
  it("不少于 6 个标识时对半分到两轨，指标按 dl 输出", () => {
    const logos = Array.from({ length: 6 }, (_, i) => ({ id: `l${i}`, name: `品牌${i}` }));
    render(
      <LogoMarqueeWall
        logos={logos}
        rowLabels={["第一轨", "第二轨"]}
        metrics={[{ id: "m", value: "99.9%", label: "可用性" }]}
      />
    );
    const rowA = screen.getByRole("group", { name: "第一轨" });
    const rowB = screen.getByRole("group", { name: "第二轨" });
    expect(within(rowA).getAllByText("品牌0").length).toBeGreaterThan(0);
    expect(within(rowA).queryByText("品牌5")).not.toBeInTheDocument();
    expect(within(rowB).getAllByText("品牌5").length).toBeGreaterThan(0);
    expect(screen.getByText("可用性").tagName).toBe("DT");
    expect(screen.getByText("99.9%").tagName).toBe("DD");
  });
});

describe("FeatureScrollStory 吸顶特性叙事节", () => {
  it("章节导航点击后高亮并回调", () => {
    const features: StoryFeature[] = [
      { id: "a", title: "协作", description: "说明一", visual: <div>面板一</div>, points: ["要点一"] },
      { id: "b", title: "版本", description: "说明二", visual: <div>面板二</div> },
    ];
    const onActiveChange = vi.fn();
    render(<FeatureScrollStory title="叙事" features={features} onActiveChange={onActiveChange} />);
    const nav = screen.getByRole("navigation", { name: "特性章节" });
    const second = within(nav).getByRole("button", { name: /版本/ });
    fireEvent.click(second);
    expect(onActiveChange).toHaveBeenCalledWith("b");
    expect(second).toHaveAttribute("aria-current", "step");
    expect(window.scrollTo).toHaveBeenCalled();
    expect(screen.getByText("要点一")).toBeInTheDocument();
  });
});

const PLANS: ComparisonPlan[] = [
  { id: "free", name: "免费版" },
  { id: "pro", name: "专业版", highlight: true },
];
const GROUPS: ComparisonGroup[] = [
  {
    id: "g",
    label: "基础",
    rows: [
      { id: "same", label: "导出", values: { free: true, pro: true } },
      { id: "diff", label: "成员上限", values: { free: "5", pro: "50" } },
      { id: "sso", label: "单点登录", values: { free: false, pro: true } },
    ],
  },
];

describe("ComparisonTableBlock 方案能力对比区块", () => {
  it("差异格带标记，只看差异隐藏相同的行", async () => {
    const user = userEvent.setup();
    const onDiffOnlyChange = vi.fn();
    const { container } = render(
      <ComparisonTableBlock plans={PLANS} groups={GROUPS} onDiffOnlyChange={onDiffOnlyChange} />
    );
    const table = screen.getByRole("table");
    expect(within(table).getByRole("rowheader", { name: "导出" })).toBeInTheDocument();
    expect(container.querySelectorAll("td[data-changed]").length).toBe(2);

    const toggle = screen.getByRole("switch", { name: "只看差异" });
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "true");
    expect(onDiffOnlyChange).toHaveBeenCalledWith(true);
    expect(within(table).queryByRole("rowheader", { name: "导出" })).not.toBeInTheDocument();
    expect(within(table).getByRole("rowheader", { name: "成员上限" })).toBeInTheDocument();
  });

  it("窄屏视图默认聚焦推荐方案，切换后标出相对上一档的变化", async () => {
    const user = userEvent.setup();
    render(<ComparisonTableBlock plans={PLANS} groups={GROUPS} />);
    const picker = screen.getByRole("group", { name: "选择方案" });
    expect(within(picker).getByRole("button", { name: "专业版" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByText("较免费版有变化").length).toBe(2);
    await user.click(within(picker).getByRole("button", { name: "免费版" }));
    expect(screen.queryAllByText("较免费版有变化").length).toBe(0);
  });
});

describe("CtaAmbientBanner 文末转化横幅", () => {
  it("关闭光效时不渲染流光轨，曜石表面使用反色", () => {
    const { container, rerender } = render(<CtaAmbientBanner title="转化" surface="obsidian" effect="none" />);
    expect(container.querySelector(".linyi-border-beam")).toBeNull();
    expect(container.querySelector(".bg-inverse")).not.toBeNull();
    rerender(<CtaAmbientBanner title="转化" effect="beam" />);
    expect(container.querySelector(".linyi-border-beam")).not.toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "转化" })).toBeInTheDocument();
  });
});

describe("SiteFooterMatrix 多列页脚区块", () => {
  const columns = [{ id: "p", title: "产品", links: [{ label: "定价", href: "#pricing" }, { label: "仓库", href: "https://example.com", external: true }] }];

  it("邮箱格式不对时提示错误并关联到输入框", async () => {
    const user = userEvent.setup();
    const onSubscribe = vi.fn();
    render(<SiteFooterMatrix brand={{ name: "品牌" }} columns={columns} onSubscribe={onSubscribe} />);
    const input = screen.getByLabelText("邮箱地址");
    await user.type(input, "abc");
    await user.click(screen.getByRole("button", { name: "订阅" }));
    expect(onSubscribe).not.toHaveBeenCalled();
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("请输入有效的邮箱地址");
  });

  it("提交中禁用按钮，成功与失败分别提示", async () => {
    const user = userEvent.setup();
    let resolve: () => void = () => {};
    const onSubscribe = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    render(<SiteFooterMatrix brand={{ name: "品牌" }} columns={columns} onSubscribe={onSubscribe} />);
    await user.type(screen.getByLabelText("邮箱地址"), "a@b.cn");
    await user.click(screen.getByRole("button", { name: "订阅" }));
    expect(onSubscribe).toHaveBeenCalledWith("a@b.cn");
    expect(screen.getByRole("button", { name: "提交中" })).toBeDisabled();
    await act(async () => resolve());
    expect(screen.getByText("已订阅，确认邮件已发送")).toBeInTheDocument();

    onSubscribe.mockImplementationOnce(() => Promise.reject(new Error("服务暂不可用")));
    await user.click(screen.getByRole("button", { name: "订阅" }));
    expect(await screen.findByText("服务暂不可用")).toBeInTheDocument();
  });

  it("链接分栏与外链标注，点击回调", async () => {
    const user = userEvent.setup();
    const onLinkClick = vi.fn((_, e: { preventDefault: () => void }) => e.preventDefault());
    render(
      <SiteFooterMatrix
        brand={{ name: "品牌" }}
        columns={columns}
        newsletter={false}
        status={{ state: "operational", label: "运行正常" }}
        onLinkClick={onLinkClick}
      />
    );
    const nav = screen.getByRole("navigation", { name: "页脚导航" });
    expect(within(nav).getByRole("heading", { name: "产品" })).toBeInTheDocument();
    expect(within(nav).getByRole("link", { name: /仓库/ })).toHaveAttribute("target", "_blank");
    await user.click(within(nav).getByRole("link", { name: "定价" }));
    expect(onLinkClick).toHaveBeenCalledWith(expect.objectContaining({ href: "#pricing" }), expect.anything());
    expect(screen.queryByLabelText("邮箱地址")).not.toBeInTheDocument();
    expect(screen.getByText("运行正常")).toBeInTheDocument();
  });
});
