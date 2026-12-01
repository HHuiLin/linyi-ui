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
import { TokenUsageMeter, formatTokens } from "@/registry/agents/token-usage-meter/component";
import { ChainOfThought } from "@/registry/agents/chain-of-thought/component";
import { ToolCallTimeline } from "@/registry/agents/tool-call-timeline/component";
import { BranchSwitcher } from "@/registry/agents/branch-switcher/component";
import { PromptSuggestions } from "@/registry/agents/prompt-suggestions/component";
import { McpServerCard } from "@/registry/agents/mcp-server-card/component";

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

describe("TokenUsageMeter 上下文用量表", () => {
  it("meter 语义与分档颜色", async () => {
    const user = userEvent.setup();
    expect(formatTokens(12400)).toBe("12.4k");
    expect(formatTokens(1250000)).toBe("1.25M");
    const { rerender } = render(<TokenUsageMeter used={124000} limit={200000} breakdown={{ input: 80000, cached: 44000 }} estimatedCost={2.6} />);
    const meter = screen.getByRole("meter", { name: "上下文用量" });
    expect(meter).toHaveAttribute("aria-valuetext", "已用 124k，上限 200k，62%");
    const details = screen.getByRole("button", { name: "用量明细" });
    expect(details).toHaveAttribute("aria-expanded", "false");
    expect(document.getElementById(details.getAttribute("aria-controls") ?? "")).toHaveAttribute("aria-hidden", "true");
    await user.click(details);
    expect(details).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("缓存命中")).toBeInTheDocument();
    expect(screen.getByText("¥2.60")).toBeInTheDocument();
    rerender(<TokenUsageMeter variant="ring" used={190000} limit={200000} />);
    expect(screen.getByText("95%")).toHaveClass("text-danger");
  });
});

describe("ChainOfThought 流式思考折叠条", () => {
  const steps = [
    { id: "a", title: "读取需求" },
    { id: "b", title: "拟定接口" },
  ];

  it("流式时展开，完成后自动收起，点击可再展开", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<ChainOfThought status="streaming" steps={steps} summary="读取需求" />);
    const toggle = screen.getByRole("button", { name: /正在思考/ });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("读取需求", { selector: "p" })).toBeInTheDocument();
    rerender(<ChainOfThought status="done" steps={steps} durationMs={3200} />);
    const done = screen.getByRole("button", { name: "思考了 3.2 秒" });
    await waitFor(() => expect(done).toHaveAttribute("aria-expanded", "false"));
    await user.click(done);
    expect(done).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByText("，已完成")).toHaveLength(2);
  });

  it("出错时保持展开并播报", () => {
    render(<ChainOfThought status="error" steps={steps} errorText="上游超时" open onOpenChange={() => {}} />);
    expect(screen.getByRole("button", { name: "上游超时" })).toHaveAttribute("aria-expanded", "true");
  });
});

describe("ToolCallTimeline 工具调用瀑布流", () => {
  it("按耗时显示并可展开输入输出", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    render(
      <ToolCallTimeline
        onExpandedChange={onExpandedChange}
        calls={[
          { id: "1", name: "search", startMs: 0, durationMs: 400, status: "success", input: { q: "抽屉" }, output: ["drawer"] },
          { id: "2", name: "write", startMs: 500, status: "running" },
        ]}
        nowMs={1000}
      />
    );
    expect(screen.getByText("总计 1.0s")).toBeInTheDocument();
    const row = screen.getByRole("button", { name: /search.*成功，开始于 0ms/ });
    await user.click(row);
    expect(row).toHaveAttribute("aria-expanded", "true");
    expect(onExpandedChange).toHaveBeenCalledWith("1");
    expect(screen.getByLabelText("search 输入")).toHaveTextContent('"q": "抽屉"');
    expect(screen.getByRole("button", { name: /write.*运行中/ })).toBeInTheDocument();
  });
});

describe("BranchSwitcher 消息分支切换", () => {
  it("默认停在最新版本，方向键切换并在两端禁用", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onRegenerate = vi.fn();
    render(<BranchSwitcher count={3} onChange={onChange} onRegenerate={onRegenerate} />);
    expect(screen.getByText("3 / 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "下一个版本" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "上一个版本" }));
    expect(onChange).toHaveBeenLastCalledWith(1);
    await user.keyboard("{Home}");
    expect(onChange).toHaveBeenLastCalledWith(0);
    expect(screen.getByText("第 1 个版本，共 3 个")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "重新生成" }));
    expect(onRegenerate).toHaveBeenCalledTimes(1);
  });
});

describe("PromptSuggestions 快捷指令卡片", () => {
  it("点击回传完整提示词，分组作为区域", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <PromptSuggestions
        onSelect={onSelect}
        suggestions={[{ label: "写作", items: [{ id: "a", title: "润色", prompt: "请润色下面这段文字" }, { id: "b", title: "翻译" }] }]}
      />
    );
    expect(screen.getByRole("region", { name: "写作" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "润色" }));
    expect(onSelect).toHaveBeenLastCalledWith("请润色下面这段文字", expect.objectContaining({ id: "a" }));
    await user.click(screen.getByRole("button", { name: "翻译" }));
    expect(onSelect).toHaveBeenLastCalledWith("翻译", expect.objectContaining({ id: "b" }));
  });
});

describe("McpServerCard MCP 服务状态卡", () => {
  it("状态、工具折叠与重连", async () => {
    const user = userEvent.setup();
    const onReconnect = vi.fn();
    const tools = [{ name: "search_components", description: "检索" }];
    const { rerender } = render(<McpServerCard name="linyi-ui" status="online" latencyMs={38} tools={tools} />);
    expect(screen.getByRole("article", { name: "linyi-ui MCP 服务" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("已连接延迟 38ms1 个工具");
    expect(screen.queryByRole("button", { name: "重连" })).not.toBeInTheDocument();
    const toggle = screen.getByRole("button", { name: "工具清单" });
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("search_components")).toBeInTheDocument();
    rerender(<McpServerCard name="linyi-ui" status="error" errorMessage="找不到 node" tools={tools} onReconnect={onReconnect} />);
    expect(screen.getByText("找不到 node")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "重连" }));
    expect(onReconnect).toHaveBeenCalledTimes(1);
    rerender(<McpServerCard name="linyi-ui" status="connecting" tools={tools} onReconnect={onReconnect} />);
    expect(screen.getByRole("button", { name: "重连" })).toBeDisabled();
  });
});
