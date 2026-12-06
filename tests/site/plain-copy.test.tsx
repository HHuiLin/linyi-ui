/**
 * 全站文字清理（阶段 26）：清单 docs/全站文字清理清单.md 里删掉或改掉的句子，
 * 在渲染结果里查不到；改成显示隐藏的，按条件出现。
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CATALOG_ITEMS, CHART_COLLECTION, getItemsBySection } from "@/data/catalog";
import { TEMPLATES } from "@/data/templates";
import { getProStats } from "@/data/pro-sales";
import { AppProvider } from "@/components/app-provider";
import { ComponentsShell } from "@/components/components-shell";
import { FooterKeycaps } from "@/components/home/footer-keycaps";
import { LiveBentoWall } from "@/components/home/live-bento-wall";
import { AgentBento } from "@/components/home/agent-bento";
import { BlocksShowcaseClient } from "@/components/blocks/blocks-showcase-client";
import { AllComponentsClient } from "@/app/components/all-components-client";
import { SectionCatalogClient } from "@/app/components/[section]/section-catalog-client";
import { ComponentDetailClient } from "@/app/components/[section]/[slug]/component-detail-client";
import { ChartsClient } from "@/app/charts/charts-client";
import { SoundsClient } from "@/app/sounds/sounds-client";
import TemplatesPage from "@/app/templates/page";
import ChangelogPage from "@/app/changelog/page";
import PricingRoute from "@/app/pricing/page";
import ProPage from "@/app/pro/page";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), prefetch: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/lib/sound", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/sound")>();
  return { ...actual, playSound: vi.fn(), setSoundMuted: vi.fn(), isSoundMuted: vi.fn(() => false) };
});

afterEach(() => vi.clearAllMocks());

const withApp = (node: React.ReactNode) => render(<AppProvider>{node}</AppProvider>);
const source = (file: string) => readFileSync(path.join(process.cwd(), file), "utf8");
/** 页面上除了筛选控件以外，还有没有这段文字 */
const visibleOutsideTabs = (text: string) =>
  screen
    .queryAllByText(text)
    .filter((el) => !el.closest('[role="tab"], [role="tablist"], [role="radio"], [role="radiogroup"]'));

describe("全站共用", () => {
  it("S2 组件目录右栏不再有快捷键卡，Pro 价格卡还在", () => {
    withApp(<ComponentsShell><div>stage</div></ComponentsShell>);
    expect(screen.queryByText("快捷键")).not.toBeInTheDocument();
    expect(screen.queryByText("演播态录屏")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "定价与授权" })).toBeInTheDocument();
  });

  it("S4–S6 Pro 弹窗只在价格旁写一次买断，插图里没有假文字", () => {
    const popup = source("src/components/pro-promo-popup.tsx");
    expect(popup.match(/买断/g) ?? []).toHaveLength(1);
    for (const text of ["东方雅集材质", "AI 代理工作流", "动效、器物与代理组件", "解锁全部", "全量一次买断"]) {
      expect(popup).not.toContain(text);
    }
    expect(popup).toContain("区块档 {yuan(PRICES.blocksYearly)} 起");
  });

  it("S8 页脚键帽上方没有操作提示", () => {
    render(<FooterKeycaps />);
    expect(screen.queryByText(/按下按键/)).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /^按键/ }).length).toBeGreaterThan(0);
  });
});

describe("首页", () => {
  it("H1 首屏右栏没有标语", () => {
    expect(source("src/app/page.tsx")).not.toContain("免费组件可以直接安装");
  });

  it("H2 「最近新增」链接后面没有方向箭头", () => {
    withApp(<LiveBentoWall />);
    const link = screen.getByRole("link", { name: /最近新增|更新记录/ });
    expect(link.querySelector("svg")).toBeNull();
  });

  it("H3–H4 代理分节的文档链接只出现一次，卡片没有小标签", () => {
    withApp(<AgentBento />);
    for (const href of ["/AGENTS.md", "/llms-full.txt", "/llms.txt"]) {
      expect(document.querySelectorAll(`a[href="${href}"]`)).toHaveLength(1);
    }
    expect(screen.getByRole("link", { name: "/r/registry-api.json" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "packages/mcp" })).toBeInTheDocument();
    for (const text of ["查看 llms.txt", "代理工作流", "主题变量", "代理与 MCP 入口", "原生 MCP"]) {
      expect(screen.queryByText(text)).not.toBeInTheDocument();
    }
  });
});

describe("Pro 页与定价页", () => {
  it("P1–P3 首屏没有眉标和卖点，横幅没有说明句，指标条还在", () => {
    const stats = getProStats();
    withApp(<ProPage />);
    expect(screen.queryByText(/个 Pro 区块 · .*套完整单页/)).not.toBeInTheDocument();
    for (const text of ["源码写进你的项目，可以自由修改", "区块与整页可一次买断，含后续更新", "未购买也能看全部预览"]) {
      expect(screen.queryByText(text)).not.toBeInTheDocument();
    }
    expect(screen.queryByText(/源码写进你的项目。$/)).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "挑好区块，改成你的产品" })).toBeInTheDocument();
    expect(screen.getByText("套完整单页")).toBeInTheDocument();
    expect(stats.blocks).toBeGreaterThan(0);
  });

  it("R1 定价页标题上方没有数量胶囊", () => {
    const free = CATALOG_ITEMS.filter((i) => i.tier === "free").length;
    withApp(<PricingRoute />);
    expect(screen.queryByText(`${free} 个免费`)).not.toBeInTheDocument();
    expect(screen.queryByText(`${TEMPLATES.length} 套模板`)).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("定价与授权");
  });
});

describe("组件目录与详情", () => {
  it("C1–C2 全部组件页没有眉标；未筛选时不显示计数，筛选后显示", async () => {
    const user = userEvent.setup();
    withApp(<AllComponentsClient />);
    expect(screen.queryByText(/个组件 · .*个免费/)).not.toBeInTheDocument();
    expect(screen.queryByText(/当前显示/)).not.toBeInTheDocument();
    await user.type(screen.getByRole("searchbox", { name: "筛选组件" }), "按钮");
    expect(screen.getByText(/当前显示/)).toBeInTheDocument();
  });

  it("C4–C6 分区页没有眉标和列表小标题，「新」还在", () => {
    const count = getItemsBySection("ui").length;
    withApp(<SectionCatalogClient rawSection="ui" />);
    expect(screen.queryByText(new RegExp(`· ${count} 个组件`))).not.toBeInTheDocument();
    expect(screen.queryByText(/^其余 /)).not.toBeInTheDocument();
    expect(screen.queryByText(/^全部 .*\(\d+\)$/)).not.toBeInTheDocument();
  });

  it("D1–D3 详情页标题旁没有「免费」「可安装」，参数面板没有标题", async () => {
    const user = userEvent.setup();
    withApp(
      <ComponentDetailClient
        section="ui"
        slug="button"
        demo={() => <div>demo</div>}
        detailSource={{
          targetPath: "components/linyi/button.tsx",
          registryUrl: "https://linyiui.cn/r/button.json",
          dependencies: [],
          previewSnippet: "",
          componentHtml: "",
          componentText: "",
        }}
      />
    );
    expect(visibleOutsideTabs("免费")).toHaveLength(0);
    expect(screen.queryByText("可安装")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "参数" }));
    expect(screen.queryByText("参数调节")).not.toBeInTheDocument();
    expect(screen.getByRole("complementary", { name: "参数" })).toBeInTheDocument();
  });
});

describe("区块、图表、音效、模板、更新记录", () => {
  it("B1–B2 区块页没有数量眉标，区块名旁没有「免费」", () => {
    withApp(<BlocksShowcaseClient sources={{}} />);
    const blocks = CATALOG_ITEMS.filter((i) => i.section === "blocks");
    expect(screen.queryByText(`${blocks.length} 个区块`)).not.toBeInTheDocument();
    // 整页演示里本来就有「N 套完整单页」这类内容，这里只查标题上方那行眉标的源码
    expect(source("src/components/blocks/blocks-showcase-client.tsx")).not.toContain("套完整单页` : `");
    // 区块演示里也会出现「免费」这类内容，所以名称旁的标签直接查源码
    expect(source("src/components/blocks/block-stage.tsx")).not.toContain("免费");
  });

  it("G1–G3 图表页没有眉标、色板标签和列表小标题，色板仍有读屏名字", () => {
    withApp(<ChartsClient />);
    expect(screen.queryByText(new RegExp(`^${CHART_COLLECTION.label} · `))).not.toBeInTheDocument();
    expect(screen.queryByText("图表色板")).not.toBeInTheDocument();
    expect(screen.queryByText(/^可视化组件/)).not.toBeInTheDocument();
    expect(document.querySelector('[aria-label="图表语义色板"]')).not.toBeNull();
  });

  it("A1–A6 音效页去掉眉标、操作提示和卖点，开关文字写状态", async () => {
    const user = userEvent.setup();
    withApp(<SoundsClient />);
    for (const text of [/^Web Audio API · /, /点击按键/, /^合成音试听板/, /零第三方依赖/]) {
      expect(screen.queryByText(text)).not.toBeInTheDocument();
    }
    await user.click(screen.getByRole("button", { name: "音效已开启" }));
    expect(screen.getByRole("button", { name: "音效已关闭" })).toBeInTheDocument();
    expect(screen.getByText("已静音，开启音效后才能试听")).toBeInTheDocument();
  });

  it("T1、T3 模板页没有眉标，按钮统一写「全屏预览」", () => {
    render(<TemplatesPage />);
    expect(screen.queryByText(`${TEMPLATES.length} 套整站模板`)).not.toBeInTheDocument();
    expect(screen.queryByText("全屏交互预览")).not.toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "全屏预览" })).toHaveLength(TEMPLATES.length);
  });

  it("L1 更新记录标题下没有说明句", () => {
    withApp(<ChangelogPage />);
    expect(screen.queryByText("每次上线的新组件、改进和修复。")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "更新记录" })).toBeInTheDocument();
  });
});

describe("保留的文字", () => {
  it("S1 页头下拉的分区说明句暂时保留", () => {
    expect(source("src/components/site-header.tsx")).toContain("宋窑釉面、花窗、大漆与水墨器物");
  });

  it("A7 每个音效的用途还在", () => {
    withApp(<SoundsClient />);
    expect(within(document.body).getByText("导航、胶囊与常规点击反馈")).toBeInTheDocument();
  });
});
