import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { getItemBySlug } from "@/data/catalog";
import { PAGES, getPageBySlug } from "@/data/pages";
import { AppProvider } from "@/components/app-provider";
import { BlocksShowcaseClient } from "@/components/blocks/blocks-showcase-client";
import { AuthFlowPage } from "@/components/pages/auth-flow-page";
import { DocsChangelogPage } from "@/components/pages/docs-changelog-page";
import { OrientalBrandPage } from "@/components/pages/oriental-brand-page";
import { PricingPage } from "@/components/pages/pricing-page";
import { SaasLandingPage } from "@/components/pages/saas-landing-page";
import { WorkspaceSettingsPage } from "@/components/pages/workspace-settings-page";

describe("完整单页数据", () => {
  it("六套单页编号、名称和区块都能对上", () => {
    expect(PAGES.map((page) => page.code)).toEqual(["P.01", "P.02", "P.03", "P.04", "P.05", "P.06"]);
    expect(new Set(PAGES.map((page) => page.slug)).size).toBe(6);
    expect(new Set(PAGES.map((page) => page.name)).size).toBe(6);
    for (const page of PAGES) {
      expect(getPageBySlug(page.slug)?.name).toBe(page.name);
      expect(page.tier).toBe("pro");
      expect(page.blockSlugs.length).toBeGreaterThan(0);
      for (const slug of page.blockSlugs) {
        expect(getItemBySlug(slug), slug).toBeDefined();
      }
    }
  });
});

describe("完整单页交互", () => {
  it("着陆页可以定位到定价", async () => {
    const user = userEvent.setup();
    render(<SaasLandingPage />);
    expect(screen.getByRole("heading", { level: 1, name: "发布记录和权限放在同一页" })).toBeVisible();
    await user.click(within(screen.getByRole("navigation", { name: "页内" })).getByRole("button", { name: "定价" }));
    expect(screen.getByRole("status")).toHaveTextContent("已定位：定价");
  });

  it("定价页带出单页数量，并能切换周期", async () => {
    const user = userEvent.setup();
    render(<PricingPage />);
    expect(screen.getByRole("heading", { level: 1, name: "定价与授权" })).toBeVisible();
    expect(screen.getAllByText("6 套完整单页").length).toBeGreaterThan(0);
    await user.click(screen.getByRole("tab", { name: "年度" }));
    expect(screen.getByRole("tab", { name: "年度" })).toHaveAttribute("aria-selected", "true");
  });

  it("认证页在四种方式之间切换，并校验邮箱", async () => {
    const user = userEvent.setup();
    render(<AuthFlowPage />);
    await user.click(screen.getByRole("button", { name: "登录" }));
    expect(screen.getByRole("status")).toHaveTextContent("请输入有效的邮箱地址");

    await user.click(screen.getByRole("tab", { name: "注册" }));
    expect(screen.getByRole("button", { name: "创建账号" })).toBeVisible();
    expect(screen.getByLabelText("姓名")).toBeVisible();

    await user.click(screen.getByRole("tab", { name: "验证码" }));
    expect(screen.getByRole("button", { name: "验证" })).toBeVisible();
    expect(screen.getByRole("button", { name: "重新发送" })).toBeVisible();

    await user.click(screen.getByRole("tab", { name: "重置密码" }));
    expect(screen.getByRole("button", { name: "发送重置邮件" })).toBeVisible();
  });

  it("设置中心可以切到账单和审计", async () => {
    const user = userEvent.setup();
    render(<WorkspaceSettingsPage />);
    expect(screen.getByDisplayValue("青简")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "账单" }));
    // 切换分区时面板从透明淡入，等动画把透明度拉回来再判断。
    await waitFor(() => expect(screen.getByText("构建分钟数")).toBeVisible());
    await user.click(screen.getByRole("button", { name: "审计" }));
    expect(screen.getAllByText("删除项目").length).toBeGreaterThan(0);
  });

  it("文档树切换正文", async () => {
    const user = userEvent.setup();
    render(<DocsChangelogPage />);
    expect(screen.getByRole("heading", { level: 1, name: "安装" })).toBeVisible();
    const themeNode = screen.getByRole("treeitem", { name: "主题" });
    themeNode.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("heading", { level: 1, name: "主题" })).toBeVisible();
    expect(screen.getByText("data-theme 设为 paper 时使用浅色宣纸底。")).toBeVisible();
  });

  it("器物专题页排开展陈", () => {
    render(<OrientalBrandPage />);
    expect(screen.getAllByText("听雨轩").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "看工序" })).toBeVisible();
    expect(screen.getByRole("tab", { name: /选泥/ })).toBeVisible();
  });
});

describe("区块页的完整单页分类", () => {
  it("切到完整单页后列出六套", async () => {
    const user = userEvent.setup();
    render(
      <AppProvider>
        <BlocksShowcaseClient sources={{}} />
      </AppProvider>
    );
    await user.click(screen.getByRole("tab", { name: "完整单页" }));
    // 只认页头的计数；单页预览懒加载后，定价卡里也会出现同样的文字。
    expect(screen.getByText("6 套完整单页", { selector: "div" })).toBeVisible();
    expect(screen.getByRole("link", { name: "SaaS 产品着陆页" })).toBeVisible();
    expect(screen.getByRole("link", { name: "东方器物品牌专题页" })).toBeVisible();
    expect(screen.queryByRole("link", { name: "视差舞台首屏" })).not.toBeInTheDocument();
  });
});
