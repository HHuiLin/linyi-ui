import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { getItemBySlug } from "@/data/catalog";
import { TEMPLATES, getTemplateBySlug } from "@/data/templates";
import { AiEvalHubTemplate } from "@/components/templates/ai-eval-hub-template";
import { DesignStudioTemplate } from "@/components/templates/design-studio-template";
import { DevtoolDocsTemplate } from "@/components/templates/devtool-docs-template";
import { OrientalCommerceTemplate } from "@/components/templates/oriental-commerce-template";

describe("整站模板数据", () => {
  it("八套模板都有编号、区块、目录和接入步骤", () => {
    expect(TEMPLATES.map((tpl) => tpl.code)).toEqual(["T.01", "T.02", "T.03", "T.04", "T.05", "T.06", "T.07", "T.08"]);
    expect(new Set(TEMPLATES.map((tpl) => tpl.slug)).size).toBe(8);
    expect(new Set(TEMPLATES.map((tpl) => tpl.name)).size).toBe(8);
    for (const tpl of TEMPLATES) {
      expect(getTemplateBySlug(tpl.slug)?.name).toBe(tpl.name);
      expect(tpl.blockSlugs.length).toBeGreaterThan(0);
      expect(tpl.fileTree.length).toBeGreaterThan(0);
      expect(tpl.setupSteps.length).toBeGreaterThan(0);
      for (const slug of tpl.blockSlugs) {
        expect(getItemBySlug(slug), slug).toBeDefined();
      }
    }
  });
});

describe("开发者工具与文档站", () => {
  it("可以切换 SDK 语言，并在文档树里发送请求", async () => {
    const user = userEvent.setup();
    render(<DevtoolDocsTemplate />);

    expect(screen.getByRole("heading", { level: 1, name: /安装、鉴权、调用/ })).toBeVisible();
    await user.click(screen.getByRole("tab", { name: "Python" }));
    expect(screen.getByText(/from yanbian import Client/)).toBeVisible();

    const models = screen.getByRole("treeitem", { name: "列出模型" });
    models.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByText("/v1/models")).toBeVisible();
    expect(screen.getByText("这个接口没有请求体。")).toBeVisible();

    const create = screen.getByRole("treeitem", { name: "创建补全" });
    create.focus();
    await user.keyboard("{Enter}");
    await user.click(screen.getByRole("button", { name: "发送请求" }));
    expect(await screen.findByText(/chat_2048/)).toBeVisible();
    expect(screen.getByText("请求完成")).toBeVisible();

    await user.clear(screen.getByLabelText("请求内容"));
    await user.click(screen.getByRole("button", { name: "发送请求" }));
    expect(screen.getByText("请填写请求内容")).toBeVisible();
  });
});

describe("AI 知识库与评测平台", () => {
  it("侧栏可以切换五个视图", async () => {
    const user = userEvent.setup();
    render(<AiEvalHubTemplate />);
    const nav = screen.getByRole("navigation", { name: "主导航" });

    expect(screen.getAllByText("器物说明").length).toBeGreaterThan(0);

    await user.click(within(nav).getByRole("button", { name: "知识库" }));
    expect(within(nav).getByRole("button", { name: "知识库" })).toHaveAttribute("aria-current", "page");
    await waitFor(() => expect(screen.getByText("召回查询")).toBeVisible());

    await user.click(within(nav).getByRole("button", { name: "评测" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "北窗" })).toBeVisible());

    await user.click(within(nav).getByRole("button", { name: "工作流" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "运行" })).toBeVisible());

    await user.click(within(nav).getByRole("button", { name: "账单" }));
    await waitFor(() => expect(screen.getByText("构建分钟数")).toBeVisible());
  });
});

describe("作品集与设计工作室站", () => {
  it("可以按类别筛选，展开案例，并校验委托表单", async () => {
    const user = userEvent.setup();
    render(<DesignStudioTemplate />);

    expect(screen.getByRole("heading", { level: 1, name: "听雨工作室" })).toBeVisible();
    await user.click(screen.getByRole("radio", { name: "类别：空间" }));
    await waitFor(() => expect(screen.getByRole("button", { name: /听雨茶席/ })).toBeVisible());
    expect(screen.queryByRole("button", { name: /宣纸样本/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /听雨茶席/ }));
    expect(await screen.findByRole("dialog", { name: "听雨茶席" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "收起" }));

    await user.click(screen.getByRole("button", { name: "提交委托" }));
    expect(screen.getByRole("status")).toHaveTextContent("请填写姓名");
    await user.type(screen.getByLabelText("姓名"), "林");
    await user.type(screen.getByLabelText("邮箱"), "lin@example.com");
    await user.type(screen.getByLabelText("想做的内容"), "一套样本册");
    await user.click(screen.getByRole("button", { name: "提交委托" }));
    expect(screen.getByRole("status")).toHaveTextContent("已收到，工作室会按邮箱回复");
  });
});

describe("东方器物与茶室商店", () => {
  it("可以切换材质并放入购物清单", async () => {
    const user = userEvent.setup();
    render(<OrientalCommerceTemplate />);

    expect(screen.getByRole("heading", { level: 2, name: "先看器物，再看工序" })).toBeVisible();
    await user.click(screen.getByRole("radio", { name: "材质：月白" }));
    await user.click(screen.getByRole("button", { name: "放入清单" }));
    await user.click(screen.getByRole("button", { name: "清单，1 件" }));
    const cart = await screen.findByRole("dialog", { name: "购物清单" });
    expect(within(cart).getByText(/月白/)).toBeVisible();
    await user.click(within(cart).getByRole("button", { name: "增加 天青釉洗" }));
    expect(within(cart).getByText("2")).toBeVisible();
  });
});
