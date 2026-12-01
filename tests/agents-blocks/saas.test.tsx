import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppShellSidebar, type ShellNavGroup } from "@/registry/blocks/app-shell-sidebar/component";
import {
  AnalyticsDashboardBlock,
  type DashboardSnapshot,
} from "@/registry/blocks/analytics-dashboard-block/component";
import type { DataTableColumn } from "@/registry/blocks/data-table/component";
import { BillingSubscriptionBlock } from "@/registry/blocks/billing-subscription-block/component";
import { OnboardingWizard, type WizardStep } from "@/registry/blocks/onboarding-wizard/component";
import { TeamRbacPanel, type RoleGrants } from "@/registry/blocks/team-rbac-panel/component";
import { AuditLogTimeline, type AuditEntry, type AuditFilters } from "@/registry/blocks/audit-log-timeline/component";

afterEach(() => {
  vi.restoreAllMocks();
});

const WORKSPACES = [
  { id: "studio", name: "主工作区", description: "团队版" },
  { id: "lab", name: "实验工作区", description: "免费版" },
];

const NAV: ShellNavGroup[] = [
  {
    id: "main",
    label: "工作台",
    items: [
      { id: "overview", label: "概览" },
      {
        id: "analytics",
        label: "分析",
        children: [
          { id: "traffic", label: "流量" },
          { id: "funnel", label: "转化" },
        ],
      },
    ],
  },
];

function mockWidth(width: number) {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    right: width,
    bottom: 640,
    width,
    height: 640,
    toJSON() {
      return {};
    },
  });
}

describe("AppShellSidebar 多级侧栏应用壳", () => {
  it("展开当前项的上级，点击叶子项回传并标为当前页", async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(
      <AppShellSidebar
        workspaces={WORKSPACES}
        navGroups={NAV}
        defaultActiveItemId="funnel"
        onNavigate={onNavigate}
        breadcrumbs={[{ label: "主工作区" }, { label: "转化" }]}
        onSearchOpen={vi.fn()}
      />
    );
    expect(screen.getByRole("button", { name: "分析" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "转化" })).toHaveAttribute("aria-current", "page");
    await user.click(screen.getByRole("button", { name: "流量" }));
    expect(onNavigate).toHaveBeenCalledWith(expect.objectContaining({ id: "traffic" }), expect.anything());
    expect(screen.getByRole("button", { name: "流量" })).toHaveAttribute("aria-current", "page");
  });

  it("受控导航与折叠只回调，不自行改状态", async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    const onCollapsedChange = vi.fn();
    render(
      <AppShellSidebar
        workspaces={WORKSPACES}
        navGroups={NAV}
        activeItemId="overview"
        onNavigate={onNavigate}
        collapsed={false}
        onCollapsedChange={onCollapsedChange}
      />
    );
    await user.click(screen.getByRole("button", { name: "概览" }));
    expect(onNavigate).toHaveBeenCalledWith(expect.objectContaining({ id: "overview" }), expect.anything());
    expect(screen.getByRole("button", { name: "概览" })).toHaveAttribute("aria-current", "page");
    await user.click(screen.getByRole("button", { name: "收起侧栏" }));
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "收起侧栏" })).toBeInTheDocument();
  });

  it("切换工作区，窄宽度时侧栏改为抽屉", async () => {
    const user = userEvent.setup();
    const onWorkspaceChange = vi.fn();
    const { unmount } = render(
      <AppShellSidebar workspaces={WORKSPACES} navGroups={NAV} onWorkspaceChange={onWorkspaceChange} />
    );
    await user.click(screen.getByRole("button", { name: /切换工作区/ }));
    await user.click(await screen.findByRole("menuitem", { name: /实验工作区/ }));
    expect(onWorkspaceChange).toHaveBeenCalledWith("lab");
    unmount();

    mockWidth(360);
    const onNavigate = vi.fn();
    render(
      <AppShellSidebar workspaces={WORKSPACES} navGroups={NAV} onNavigate={onNavigate} defaultActiveItemId="overview" />
    );
    expect(screen.queryByRole("button", { name: "收起侧栏" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "打开导航" }));
    const dialog = await screen.findByRole("dialog", { name: "主导航" });
    await user.click(within(dialog).getByRole("button", { name: "概览" }));
    expect(onNavigate).toHaveBeenCalledWith(expect.objectContaining({ id: "overview" }), expect.anything());
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "主导航" })).not.toBeInTheDocument());
  });
});

interface PageRow {
  id: string;
  path: string;
}

function snapshot(visits: number): DashboardSnapshot<PageRow> {
  return {
    kpis: [
      { id: "visits", label: "访问量", value: visits, previous: 100 },
      { id: "bounce", label: "跳出率", value: 30, previous: 40, lowerIsBetter: true, format: (n) => `${n}%` },
    ],
    trend: [{ label: "周一", values: { visits } }],
    breakdown: [{ label: "搜索", values: { desktop: visits } }],
    funnel: [
      { label: "访问", value: visits },
      { label: "注册", value: Math.round(visits / 5) },
    ],
    rows: [{ id: "p1", path: "/pricing" }],
  };
}

const RANGES = [
  { id: "7d", label: "近 7 天" },
  { id: "30d", label: "近 30 天" },
];
const COLUMNS: DataTableColumn<PageRow>[] = [{ id: "path", header: "页面", accessorKey: "path" }];

describe("AnalyticsDashboardBlock 多图联动分析看板", () => {
  const chartProps = {
    ranges: RANGES,
    trendSeries: [{ key: "visits", label: "访问" }],
    breakdownSeries: [{ key: "desktop", label: "桌面端" }],
    columns: COLUMNS,
    getRowId: (row: PageRow) => row.id,
  };

  it("切换区间后指标、环比与明细一起更新，方向键可移动", async () => {
    const user = userEvent.setup();
    render(
      <AnalyticsDashboardBlock
        title="产品分析"
        {...chartProps}
        defaultRange="7d"
        data={{ "7d": snapshot(120), "30d": snapshot(480) }}
      />
    );
    const visits = screen.getByText("访问量").closest("div");
    expect(visits).not.toBeNull();
    expect(within(visits as HTMLElement).getByText("120")).toBeInTheDocument();
    expect(screen.getByText("+20.0%")).toBeInTheDocument();
    expect(screen.getByText("-25.0%")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "明细，可横向滚动" })).toHaveAttribute("tabindex", "0");
    expect(screen.getByText("/pricing")).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "近 30 天" }));
    expect(within(screen.getByText("访问量").closest("div") as HTMLElement).getByText("480")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "近 30 天" })).toHaveAttribute("aria-checked", "true");

    screen.getByRole("radio", { name: "近 30 天" }).focus();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("radio", { name: "近 7 天" })).toHaveAttribute("aria-checked", "true");
  });

  it("受控区间只回调，加载时保留数据并标记忙碌", async () => {
    const user = userEvent.setup();
    const onRangeChange = vi.fn();
    const { container } = render(
      <AnalyticsDashboardBlock
        title="产品分析"
        {...chartProps}
        range="7d"
        onRangeChange={onRangeChange}
        snapshot={snapshot(120)}
        loading
      />
    );
    expect(container.querySelector("section")).toHaveAttribute("aria-busy", "true");
    expect(within(screen.getByText("访问量").closest("div") as HTMLElement).getByText("120")).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: "近 30 天" }));
    expect(onRangeChange).toHaveBeenCalledWith("30d");
    expect(screen.getByRole("radio", { name: "近 7 天" })).toHaveAttribute("aria-checked", "true");
  });
});

describe("BillingSubscriptionBlock 账单与订阅管理", () => {
  const plan = {
    name: "团队版",
    price: "¥79",
    period: "/ 月",
    status: "active" as const,
    renewalNote: "2027 年 1 月 1 日续费",
  };
  const quotas = [{ id: "storage", label: "存储空间", used: 86, limit: 100, unit: "GB" }];
  const methods = [
    { id: "pm-1", brand: "信用卡", last4: "4242", isDefault: true },
    { id: "pm-2", brand: "对公账户", last4: "0019" },
  ];
  const invoices = [
    { id: "a", number: "LY-1", date: "2026-11-01", amount: "¥79.00", status: "paid" as const },
    { id: "b", number: "LY-0", date: "2026-10-01", amount: "¥79.00", status: "void" as const },
  ];

  it("配额条按比例缩放，作废账单不可下载，移除支付方式走回调", async () => {
    const user = userEvent.setup();
    const onDownload = vi.fn();
    const onRemove = vi.fn();
    render(
      <BillingSubscriptionBlock
        plan={plan}
        quotas={quotas}
        paymentMethods={methods}
        invoices={invoices}
        onDownloadInvoice={onDownload}
        onRemovePaymentMethod={onRemove}
      />
    );
    const meter = screen.getByRole("meter", { name: "存储空间" });
    expect(meter).toHaveAttribute("aria-valuenow", "86");
    expect(meter).toHaveAttribute("aria-valuetext", "86 / 100 GB，已用 86%");
    expect(meter.firstElementChild).toHaveClass("bg-warning");
    expect(meter.firstElementChild).toHaveStyle({ transform: "scaleX(0.86)" });
    expect(screen.getByRole("region", { name: "历史账单，可横向滚动" })).toHaveAttribute("tabindex", "0");
    expect(screen.queryByRole("button", { name: "下载账单 LY-0" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "下载账单 LY-1" }));
    expect(onDownload).toHaveBeenCalledWith(expect.objectContaining({ id: "a" }));
    await user.click(screen.getByRole("button", { name: "移除 对公账户 末四位 0019" }));
    expect(onRemove).toHaveBeenCalledWith("pm-2");
  });

  it("取消订阅在回调完成前保持对话框，失败时不关闭", async () => {
    const user = userEvent.setup();
    let release: (() => void) | undefined;
    const onCancel = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          release = resolve;
        })
    );
    const { unmount } = render(
      <BillingSubscriptionBlock plan={plan} onCancelSubscription={onCancel} cancelDescription="周期结束前仍可使用。" />
    );
    await user.click(screen.getByRole("button", { name: "取消订阅" }));
    const dialog = await screen.findByRole("alertdialog", { name: "取消 团队版 订阅？" });
    expect(within(dialog).getByText("周期结束前仍可使用。")).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "确认取消" }));
    expect(await screen.findByRole("button", { name: "处理中" })).toHaveAttribute("aria-busy", "true");
    release?.();
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    unmount();

    const onFail = vi.fn(() => Promise.reject(new Error("失败")));
    render(<BillingSubscriptionBlock plan={plan} onCancelSubscription={onFail} />);
    await user.click(screen.getByRole("button", { name: "取消订阅" }));
    fireEvent.click(await screen.findByRole("button", { name: "确认取消" }));
    await waitFor(() => expect(onFail).toHaveBeenCalled());
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "确认取消" })).toBeEnabled();
  });
});

function stepsOf(name: string, mode: "ok" | "message" | "throw"): WizardStep[] {
  return [
    {
      id: "name",
      title: "填写名称",
      validate: () => (name.trim().length < 2 ? "名称至少 2 个字" : null),
      content: <span>名称已填 {name}</span>,
    },
    { id: "invite", title: "邀请同事", optional: true, content: <p>可跳过</p> },
    {
      id: "check",
      title: "检查仓库",
      validate: () => {
        if (mode === "throw") return Promise.reject(new Error("网络中断"));
        if (mode === "message") return Promise.resolve("仓库不可访问");
        return Promise.resolve(null);
      },
      content: <p>仓库检查</p>,
    },
  ];
}

describe("OnboardingWizard 多步引导向导", () => {
  it("校验失败时停在当前步，跳过可选步后完成", async () => {
    const user = userEvent.setup();
    const onSkip = vi.fn();
    const onComplete = vi.fn(() => Promise.resolve());
    const view = render(<OnboardingWizard title="开始设置" steps={stepsOf("", "ok")} onSkip={onSkip} onComplete={onComplete} />);
    await user.click(screen.getByRole("button", { name: "下一步" }));
    expect(screen.getByRole("alert")).toHaveTextContent("名称至少 2 个字");
    expect(screen.getByRole("button", { name: /填写名称/ })).toHaveAttribute("aria-current", "step");

    view.rerender(<OnboardingWizard title="开始设置" steps={stepsOf("临听", "ok")} onSkip={onSkip} onComplete={onComplete} />);
    await user.click(screen.getByRole("button", { name: "下一步" }));
    expect(screen.getByRole("heading", { name: "邀请同事" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "跳过" }));
    expect(onSkip).toHaveBeenCalledWith("invite");
    expect(screen.getByText("已跳过")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "完成设置" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "设置完成" })).toBeInTheDocument());
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("异步校验返回错误或抛错时不进入完成态", async () => {
    const user = userEvent.setup();
    const view = render(<OnboardingWizard defaultStep="check" steps={stepsOf("临听", "message")} />);
    await user.click(screen.getByRole("button", { name: "完成设置" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("仓库不可访问");
    expect(screen.queryByRole("heading", { name: "设置完成" })).not.toBeInTheDocument();

    view.rerender(<OnboardingWizard defaultStep="check" steps={stepsOf("临听", "throw")} />);
    await user.click(screen.getByRole("button", { name: "完成设置" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("网络中断");
  });

  it("受控步骤只回调", async () => {
    const user = userEvent.setup();
    const onStepChange = vi.fn();
    render(<OnboardingWizard steps={stepsOf("临听", "ok")} step="name" onStepChange={onStepChange} />);
    await user.click(screen.getByRole("button", { name: "下一步" }));
    expect(onStepChange).toHaveBeenCalledWith("invite");
    expect(screen.getByRole("heading", { name: "填写名称" })).toBeInTheDocument();
  });
});

const ROLES = [
  { id: "owner", name: "所有者", locked: true },
  { id: "viewer", name: "访客" },
];
const PERMISSIONS = [
  { id: "project.view", label: "查看项目", group: "项目" },
  { id: "project.edit", label: "编辑项目", group: "项目" },
];
const GRANTS: RoleGrants = { owner: ["project.view", "project.edit"], viewer: ["project.view"] };
const MEMBERS = [
  { id: "m1", name: "林一", email: "lin@example.com", roleId: "owner", isSelf: true },
  { id: "m2", name: "陈澈", email: "chen@example.com", roleId: "viewer" },
  { id: "m3", name: "许棠", email: "xu@example.com", roleId: "viewer" },
];

describe("TeamRbacPanel 成员与角色权限", () => {
  it("校验邀请邮箱，按姓名筛选，锁定角色的权限不可改", async () => {
    const user = userEvent.setup();
    const onInvite = vi.fn();
    const onGrantsChange = vi.fn();
    render(
      <TeamRbacPanel
        members={MEMBERS}
        roles={ROLES}
        permissions={PERMISSIONS}
        grants={GRANTS}
        onGrantsChange={onGrantsChange}
        onInvite={onInvite}
        onRoleChange={vi.fn()}
        onRemoveMember={vi.fn()}
      />
    );
    await user.type(screen.getByLabelText("被邀请人邮箱"), "不是邮箱");
    await user.click(screen.getByRole("button", { name: "发送邀请" }));
    expect(screen.getByText("请输入有效的邮箱地址")).toBeInTheDocument();
    expect(onInvite).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText("被邀请人邮箱"));
    await user.type(screen.getByLabelText("被邀请人邮箱"), "lin@example.com");
    await user.click(screen.getByRole("button", { name: "发送邀请" }));
    expect(screen.getByText("该邮箱已在团队中或已有待接受的邀请")).toBeInTheDocument();

    await user.type(screen.getByLabelText("按姓名或邮箱筛选"), "许棠");
    expect(screen.getByText("许棠")).toBeInTheDocument();
    expect(screen.queryByText("陈澈")).not.toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "角色权限" }));
    const locked = screen.getByRole("switch", { name: "所有者：查看项目" });
    const editable = screen.getByRole("switch", { name: "访客：查看项目" });
    expect(locked).toHaveAttribute("aria-disabled", "true");
    expect(editable).toHaveAttribute("aria-checked", "true");
    await user.click(editable);
    expect(onGrantsChange).toHaveBeenCalledWith(
      expect.objectContaining({ viewer: [] }),
      { roleId: "viewer", permissionId: "project.view", granted: false }
    );
    expect(editable).toHaveAttribute("aria-checked", "true");
  });

  it("移除成员在回调完成前保持确认框", async () => {
    const user = userEvent.setup();
    let release: (() => void) | undefined;
    const onRemove = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          release = resolve;
        })
    );
    render(
      <TeamRbacPanel
        members={MEMBERS}
        roles={ROLES}
        permissions={PERMISSIONS}
        onRemoveMember={onRemove}
        onRoleChange={vi.fn()}
      />
    );
    await user.click(screen.getByRole("button", { name: "移除 陈澈" }));
    const dialog = await screen.findByRole("alertdialog", { name: "移除 陈澈？" });
    expect(within(dialog).getByText(/chen@example.com 将失去这个工作区的访问权限/)).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "确认移除" }));
    expect(await screen.findByRole("button", { name: "处理中" })).toHaveAttribute("aria-busy", "true");
    release?.();
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
  });
});

const ACTIONS = [
  { id: "role.update", label: "调整角色", tone: "warning" as const },
  { id: "member.invite", label: "邀请成员", tone: "success" as const },
];
const LIN = { id: "u1", name: "林一" };
const CHEN = { id: "u2", name: "陈澈" };
const ENTRIES: AuditEntry[] = [
  {
    id: "e1",
    actor: CHEN,
    action: "role.update",
    target: "成员 许棠",
    timestamp: "2026-12-01T02:00:00Z",
    ip: "10.0.0.1",
    changes: { before: { role: "访客" }, after: { role: "编辑者" } },
  },
  {
    id: "e2",
    actor: LIN,
    action: "member.invite",
    target: "he@example.com",
    timestamp: "2026-11-30T02:00:00Z",
    ip: "10.0.0.2",
  },
  { id: "e3", actor: CHEN, action: "member.invite", target: "gu@example.com", timestamp: "2026-11-29T02:00:00Z" },
];

describe("AuditLogTimeline 审计日志流", () => {
  it("按操作人与日期筛选，点击行在抽屉中列出字段差异", async () => {
    const user = userEvent.setup();
    render(<AuditLogTimeline entries={ENTRIES} actions={ACTIONS} />);
    expect(screen.getByText("共 3 条")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "审计日志表，可横向滚动" })).toHaveAttribute("tabindex", "0");

    await user.selectOptions(screen.getByLabelText("操作人"), "u2");
    expect(screen.getByText("共 2 条")).toBeInTheDocument();
    expect(screen.queryByText("he@example.com")).not.toBeInTheDocument();

    await user.clear(screen.getByLabelText("起始日期"));
    await user.type(screen.getByLabelText("起始日期"), "2099-01-01");
    expect(screen.getByText("没有符合条件的记录")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "清除筛选" }));
    expect(screen.getByText("共 3 条")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "查看 调整角色 成员 许棠 的详情" }));
    const dialog = await screen.findByRole("dialog", { name: "调整角色" });
    expect(within(dialog).getByText("访客")).toBeInTheDocument();
    expect(within(dialog).getByText("编辑者")).toBeInTheDocument();
    expect(within(dialog).getByLabelText("变更原始数据").textContent).toContain("role");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("受控筛选与选中只回调", async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    const onSelectedChange = vi.fn();
    const filters: AuditFilters = { actorId: "all", actionId: "all" };
    render(
      <AuditLogTimeline
        entries={ENTRIES}
        actions={ACTIONS}
        filters={filters}
        onFiltersChange={onFiltersChange}
        selectedId={null}
        onSelectedChange={onSelectedChange}
      />
    );
    await user.selectOptions(screen.getByLabelText("动作"), "role.update");
    expect(onFiltersChange).toHaveBeenCalledWith(expect.objectContaining({ actionId: "role.update", actorId: "all" }));
    expect(screen.getByText("共 3 条")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "查看 调整角色 成员 许棠 的详情" }));
    expect(onSelectedChange).toHaveBeenCalledWith("e1");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
