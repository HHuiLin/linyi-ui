import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PromptInput } from "@/registry/agents/prompt-input/component";
import { MessageBubble } from "@/registry/agents/message-bubble/component";
import { ApprovalCard } from "@/registry/agents/approval-card/component";
import { StreamingResponse } from "@/registry/agents/streaming-response/component";
import { DataTable, type DataTableColumn } from "@/registry/blocks/data-table/component";
import { AuthCard } from "@/registry/blocks/auth-card/component";
import { CommandPalette, type CommandItem } from "@/registry/blocks/command-palette-block/component";

describe("PromptInput 指令输入", () => {
  it("Enter 提交载荷，Shift+Enter 换行", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<PromptInput onSubmit={onSubmit} defaultContexts={[]} />);
    const textarea = screen.getByRole("textbox", { name: "指令输入" });
    await user.type(textarea, "生成登录页{Shift>}{Enter}{/Shift}带第三方登录");
    expect(textarea).toHaveValue("生成登录页\n带第三方登录");
    await user.keyboard("{Enter}");
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ prompt: "生成登录页\n带第三方登录", contexts: [] });
  });

  it("空内容不可发送", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<PromptInput onSubmit={onSubmit} />);
    expect(screen.getByRole("button", { name: /发送/ })).toBeDisabled();
    await user.type(screen.getByRole("textbox", { name: "指令输入" }), "{Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("受控值与流式状态下的停止生成", async () => {
    const user = userEvent.setup();
    const onStop = vi.fn();
    const onValueChange = vi.fn();
    render(<PromptInput value="继续" onValueChange={onValueChange} status="streaming" onStop={onStop} />);
    expect(screen.getByRole("textbox", { name: "指令输入" })).toHaveValue("继续");
    await user.click(screen.getByRole("button", { name: /停止生成/ }));
    expect(onStop).toHaveBeenCalledTimes(1);
  });
});

describe("MessageBubble 消息气泡", () => {
  it("渲染内容与错误态重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(<MessageBubble role="assistant" content="已完成重构" status="error" errorMessage="网络中断" onRetry={onRetry} />);
    expect(screen.getByText("网络中断")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /重试/ }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("流式态提供停止操作，children 插槽优先于 content", async () => {
    const user = userEvent.setup();
    const onStop = vi.fn();
    render(
      <MessageBubble role="assistant" status="streaming" onStop={onStop}>
        <strong>自定义渲染</strong>
      </MessageBubble>
    );
    expect(screen.getByText("自定义渲染")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /停止/ }));
    expect(onStop).toHaveBeenCalledTimes(1);
  });
});

describe("ApprovalCard 工具审批", () => {
  it("非受控允许后切换状态并回调", async () => {
    const user = userEvent.setup();
    const onDecision = vi.fn();
    const onApprove = vi.fn();
    render(<ApprovalCard command="rm -rf dist" onDecision={onDecision} onApprove={onApprove} />);
    await user.click(screen.getByRole("button", { name: /^允许$/ }));
    expect(onApprove).toHaveBeenCalledTimes(1);
    expect(onDecision).toHaveBeenCalledWith("approved");
  });

  it("受控状态由外部决定", async () => {
    const user = userEvent.setup();
    const onDeny = vi.fn();
    render(<ApprovalCard command="git push" status="pending" onDeny={onDeny} />);
    await user.click(screen.getByRole("button", { name: /拒绝/ }));
    expect(onDeny).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: /拒绝/ })).toBeInTheDocument();
  });
});

describe("StreamingResponse 流式响应", () => {
  it("外部受控完成态直接输出全文", () => {
    render(<StreamingResponse text="全部内容已生成" status="done" />);
    expect(screen.getByText(/全部内容已生成/)).toBeInTheDocument();
  });

  it("错误态提供重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(<StreamingResponse text="部分" status="error" errorMessage="请求超时" onRetry={onRetry} />);
    expect(screen.getByText("请求超时")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /重试/ }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

interface Row {
  id: string;
  name: string;
  status: "运行中" | "已停止";
  calls: number;
}

const ROWS: Row[] = [
  { id: "1", name: "检索代理", status: "运行中", calls: 120 },
  { id: "2", name: "审批代理", status: "已停止", calls: 30 },
  { id: "3", name: "编码代理", status: "运行中", calls: 860 },
];

const COLUMNS: DataTableColumn<Row>[] = [
  { id: "name", header: "名称", accessorKey: "name", sortable: true },
  { id: "status", header: "状态", accessorKey: "status" },
  { id: "calls", header: "调用次数", accessorKey: "calls", sortable: true, numeric: true },
];

describe("DataTable 数据表格", () => {
  it("关键词检索过滤行", async () => {
    const user = userEvent.setup();
    render(<DataTable data={ROWS} columns={COLUMNS} getRowId={(r) => r.id} />);
    await user.type(screen.getByRole("searchbox"), "编码");
    await waitFor(() => {
      expect(screen.getByText("编码代理")).toBeInTheDocument();
      expect(screen.queryByText("检索代理")).not.toBeInTheDocument();
    });
  });

  it("点击表头排序并写入 aria-sort", async () => {
    const user = userEvent.setup();
    render(<DataTable data={ROWS} columns={COLUMNS} getRowId={(r) => r.id} searchable={false} />);
    const header = screen.getByRole("columnheader", { name: /调用次数/ });
    await user.click(within(header).getByRole("button"));
    expect(header).toHaveAttribute("aria-sort", "ascending");
    const firstDataRow = screen.getAllByRole("row")[1];
    expect(firstDataRow).toHaveTextContent("审批代理");
    await user.click(within(header).getByRole("button"));
    expect(header).toHaveAttribute("aria-sort", "descending");
  });

  it("全选后执行批量操作", async () => {
    const user = userEvent.setup();
    const onArchive = vi.fn();
    render(
      <DataTable
        data={ROWS}
        columns={COLUMNS}
        getRowId={(r) => r.id}
        bulkActions={[{ id: "archive", label: "归档", onClick: (rows) => onArchive(rows.map((r) => r.id)) }]}
      />
    );
    const checkboxes = screen.getAllByRole("checkbox");
    await user.click(checkboxes[0]);
    await user.click(await screen.findByRole("button", { name: /归档/ }));
    expect(onArchive).toHaveBeenCalledWith(["1", "2", "3"]);
  });

  it("加载态与空态", () => {
    const { rerender } = render(<DataTable data={[]} columns={COLUMNS} getRowId={(r) => r.id} loading />);
    expect(screen.getByRole("table")).toHaveAttribute("aria-busy", "true");
    rerender(<DataTable data={[]} columns={COLUMNS} getRowId={(r) => r.id} emptyTitle="还没有代理" />);
    expect(screen.getByText("还没有代理")).toBeInTheDocument();
  });
});

describe("AuthCard 登录卡片", () => {
  it("校验通过后提交邮箱与密码载荷", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<AuthCard onSubmit={onSubmit} providers={[]} />);
    await user.type(screen.getByLabelText(/邮箱/), "dev@linyi.test");
    await user.type(screen.getByLabelText(/密码/), "secret-123");
    await user.click(screen.getByRole("button", { name: /^登录/ }));
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ mode: "login", email: "dev@linyi.test", password: "secret-123" })
    );
  });

  it("密码过短时不提交", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<AuthCard onSubmit={onSubmit} providers={[]} minPasswordLength={8} />);
    await user.type(screen.getByLabelText(/邮箱/), "dev@linyi.test");
    await user.type(screen.getByLabelText(/密码/), "123");
    await user.click(screen.getByRole("button", { name: /^登录/ }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("受控模式切换注册", async () => {
    const user = userEvent.setup();
    const onModeChange = vi.fn();
    render(<AuthCard mode="login" onModeChange={onModeChange} providers={[]} />);
    await user.click(screen.getByRole("tab", { name: /注册/ }));
    expect(onModeChange).toHaveBeenCalledWith("register");
  });
});

describe("CommandPalette 命令面板", () => {
  const items: CommandItem[] = [
    { id: "new", group: "操作", label: "新建项目", keywords: ["create"] },
    { id: "theme", group: "操作", label: "切换主题" },
    { id: "docs", group: "导航", label: "打开文档" },
  ];

  it("输入筛选并用回车选择", async () => {
    const user = userEvent.setup();
    const onSelectItem = vi.fn();
    render(<CommandPalette items={items} onSelectItem={onSelectItem} showFeedback={false} />);
    const input = screen.getByRole("combobox");
    await user.type(input, "主题");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    await user.keyboard("{Enter}");
    expect(onSelectItem).toHaveBeenCalledWith(expect.objectContaining({ id: "theme" }));
  });

  it("关键词同义匹配与空结果提示", async () => {
    const user = userEvent.setup();
    render(<CommandPalette items={items} emptyTitle="没有找到命令" />);
    const input = screen.getByRole("combobox");
    await user.type(input, "create");
    expect(screen.getByRole("option", { name: /新建项目/ })).toBeInTheDocument();
    await user.clear(input);
    await user.type(input, "不存在");
    expect(screen.getByText("没有找到命令")).toBeInTheDocument();
  });
});
