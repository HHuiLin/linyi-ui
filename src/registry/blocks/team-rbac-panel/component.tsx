"use client";

import * as React from "react";
import { Loader2, Search, Send } from "lucide-react";
import { cn } from "@/lib/cn";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs/component";
import { Switch } from "@/registry/ui/switch/component";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  alertDialogActionVariants,
} from "@/registry/ui/alert-dialog/component";

export interface TeamRole {
  id: string;
  name: string;
  description?: string;
  /** 锁定的角色（如所有者）权限不可修改，成员也不能被改成或改出该角色 */
  locked?: boolean;
}

export interface TeamPermission {
  id: string;
  label: string;
  description?: string;
  /** 权限分组，矩阵按分组插入标题行 */
  group?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  roleId: string;
  avatar?: React.ReactNode;
  /** 已格式化的最近活跃时间 */
  lastActive?: string;
  /** 当前登录者本人，不显示移除按钮 */
  isSelf?: boolean;
}

export interface TeamInvite {
  id: string;
  email: string;
  roleId: string;
  /** 已格式化的发送时间 */
  sentAt: string;
  expired?: boolean;
}

export type TeamPanelTab = "members" | "invites" | "roles";
export type RoleGrants = Record<string, string[]>;

export interface TeamRbacPanelProps extends Omit<React.ComponentPropsWithRef<"section">, "title"> {
  members: TeamMember[];
  roles: TeamRole[];
  permissions: TeamPermission[];
  invites?: TeamInvite[];
  /** 受控：角色编号到权限编号列表 */
  grants?: RoleGrants;
  defaultGrants?: RoleGrants;
  onGrantsChange?: (next: RoleGrants, change: { roleId: string; permissionId: string; granted: boolean }) => void;
  /** 发送邀请；抛错时在表单下方显示错误信息 */
  onInvite?: (email: string, roleId: string) => void | Promise<void>;
  onRoleChange?: (memberId: string, roleId: string) => void;
  /** 确认移除成员；返回 Promise 时对话框显示处理中 */
  onRemoveMember?: (memberId: string) => void | Promise<void>;
  /** 移除确认说明；传入函数时可按成员生成 */
  removeDescription?: React.ReactNode | ((member: TeamMember) => React.ReactNode);
  onResendInvite?: (inviteId: string) => void;
  onRevokeInvite?: (inviteId: string) => void;
  tab?: TeamPanelTab;
  defaultTab?: TeamPanelTab;
  onTabChange?: (tab: TeamPanelTab) => void;
  /** 邀请表单默认角色，默认取第一个未锁定的角色 */
  defaultInviteRoleId?: string;
  headingLevel?: 2 | 3;
  title?: React.ReactNode;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const control =
  "h-9 rounded-control border border-line-strong bg-well px-3 text-xs text-fg outline-none transition-colors focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30";
const ghost =
  "h-8 cursor-pointer rounded-[8px] px-2 text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent";

function Avatar({ member }: { member: TeamMember }) {
  return (
    <span aria-hidden="true" className="inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-pill bg-well text-xs font-medium text-fg-secondary">
      {member.avatar ?? member.name.slice(0, 1)}
    </span>
  );
}

/**
 * 成员与角色权限区块：邮件邀请表单、成员筛选与改角色、待接受邀请管理、角色权限开关矩阵。
 * 数据全部由外部传入，权限矩阵可受控；移除成员走确认对话框。
 */
export function TeamRbacPanel({
  members,
  roles,
  permissions,
  invites = [],
  grants: grantsProp,
  defaultGrants = {},
  onGrantsChange,
  onInvite,
  onRoleChange,
  onRemoveMember,
  removeDescription,
  onResendInvite,
  onRevokeInvite,
  tab: tabProp,
  defaultTab = "members",
  onTabChange,
  defaultInviteRoleId,
  headingLevel = 2,
  title = "成员与权限",
  className,
  ...props
}: TeamRbacPanelProps) {
  const H = `h${headingLevel}` as "h2" | "h3";
  const roleById = React.useMemo(() => new Map(roles.map((r) => [r.id, r])), [roles]);
  const assignable = roles.filter((r) => !r.locked);

  const [innerTab, setInnerTab] = React.useState<TeamPanelTab>(defaultTab);
  const tab = tabProp ?? innerTab;
  const changeTab = (value: unknown) => {
    const next = value as TeamPanelTab;
    if (tabProp === undefined) setInnerTab(next);
    onTabChange?.(next);
  };

  const [innerGrants, setInnerGrants] = React.useState<RoleGrants>(defaultGrants);
  const grants = grantsProp ?? innerGrants;
  const toggleGrant = (roleId: string, permissionId: string, granted: boolean) => {
    const list = grants[roleId] ?? [];
    const next = { ...grants, [roleId]: granted ? [...list, permissionId] : list.filter((p) => p !== permissionId) };
    if (grantsProp === undefined) setInnerGrants(next);
    onGrantsChange?.(next, { roleId, permissionId, granted });
  };

  // 邀请表单
  const inviteId = React.useId();
  const [email, setEmail] = React.useState("");
  const [inviteRole, setInviteRole] = React.useState(defaultInviteRoleId ?? assignable[0]?.id ?? roles[0]?.id ?? "");
  const [inviteState, setInviteState] = React.useState<{ status: "idle" | "submitting" | "success" | "error"; message?: string }>({
    status: "idle",
  });
  const submitInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!EMAIL_RE.test(value)) {
      setInviteState({ status: "error", message: "请输入有效的邮箱地址" });
      return;
    }
    if (members.some((m) => m.email === value) || invites.some((i) => i.email === value && !i.expired)) {
      setInviteState({ status: "error", message: "该邮箱已在团队中或已有待接受的邀请" });
      return;
    }
    setInviteState({ status: "submitting" });
    try {
      await onInvite?.(value, inviteRole);
      setEmail("");
      setInviteState({ status: "success", message: `已向 ${value} 发送邀请` });
    } catch (err) {
      setInviteState({ status: "error", message: err instanceof Error && err.message ? err.message : "邀请没有发送成功，请稍后再试" });
    }
  };

  // 成员筛选
  const [query, setQuery] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState("all");
  const filtered = members.filter((m) => {
    if (roleFilter !== "all" && m.roleId !== roleFilter) return false;
    const q = query.trim().toLowerCase();
    return !q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q);
  });

  // 移除确认
  const [removing, setRemoving] = React.useState<TeamMember | null>(null);
  const [removeBusy, setRemoveBusy] = React.useState(false);
  const confirmRemove = async () => {
    if (!removing) return;
    setRemoveBusy(true);
    try {
      await onRemoveMember?.(removing.id);
      setRemoving(null);
    } catch {
      // 失败时保持对话框打开，错误提示由业务层负责
    } finally {
      setRemoveBusy(false);
    }
  };

  const groupedPermissions = React.useMemo(() => {
    const out: { group?: string; items: TeamPermission[] }[] = [];
    for (const p of permissions) {
      const last = out[out.length - 1];
      if (last && last.group === p.group) last.items.push(p);
      else out.push({ group: p.group, items: [p] });
    }
    return out;
  }, [permissions]);

  const pendingInvites = invites.filter((i) => !i.expired).length;

  return (
    <section className={cn("@container w-full", className)} {...props}>
      <div className="mx-auto min-w-0 max-w-5xl space-y-4 px-4 py-6 @3xl:py-8">
        <H className="text-lg font-semibold tracking-tight text-fg">{title}</H>

        {onInvite && (
          <form onSubmit={submitInvite} noValidate className="rounded-panel border border-line bg-surface p-4">
            <div className="flex flex-col gap-2 @xl:flex-row">
              <label htmlFor={`${inviteId}-email`} className="sr-only">
                被邀请人邮箱
              </label>
              <input
                id={`${inviteId}-email`}
                type="email"
                inputMode="email"
                autoComplete="off"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (inviteState.status !== "submitting") setInviteState({ status: "idle" });
                }}
                placeholder="输入邮箱邀请成员"
                aria-invalid={inviteState.status === "error" || undefined}
                aria-describedby={`${inviteId}-msg`}
                className={cn(control, "min-w-0 flex-1")}
              />
              <div className="flex gap-2">
                <label htmlFor={`${inviteId}-role`} className="sr-only">
                  邀请角色
                </label>
                <select
                  id={`${inviteId}-role`}
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className={cn(control, "min-w-0 flex-1 cursor-pointer pr-8 @xl:w-32 @xl:flex-none")}
                >
                  {assignable.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  disabled={inviteState.status === "submitting"}
                  aria-busy={inviteState.status === "submitting" || undefined}
                  className="ui-btn ui-btn-accent h-9 shrink-0 gap-1.5 rounded-[8px] px-3.5 text-xs"
                >
                  {inviteState.status === "submitting" ? (
                    <Loader2 aria-hidden="true" className="size-3.5 animate-spin motion-reduce:animate-none" />
                  ) : (
                    <Send aria-hidden="true" className="size-3.5" />
                  )}
                  {inviteState.status === "submitting" ? "发送中" : "发送邀请"}
                </button>
              </div>
            </div>
            <p
              id={`${inviteId}-msg`}
              aria-live="polite"
              className={cn(
                "mt-2 min-h-4 text-xs",
                inviteState.status === "error" ? "text-danger" : inviteState.status === "success" ? "text-success" : "text-fg-muted"
              )}
            >
              {inviteState.message}
            </p>
          </form>
        )}

        <Tabs value={tab} onValueChange={changeTab}>
          <TabsList variant="line" className="w-full justify-start gap-4 border-b border-line">
            <TabsTrigger value="members" className="flex-none">
              成员 <span className="ml-1 font-mono-num text-fg-muted">{members.length}</span>
            </TabsTrigger>
            <TabsTrigger value="invites" className="flex-none">
              待接受 <span className="ml-1 font-mono-num text-fg-muted">{pendingInvites}</span>
            </TabsTrigger>
            <TabsTrigger value="roles" className="flex-none">
              角色权限
            </TabsTrigger>
          </TabsList>

          <TabsContent value="members" className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <label className="relative min-w-0 flex-1">
                <span className="sr-only">按姓名或邮箱筛选</span>
                <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-fg-muted" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="按姓名或邮箱筛选"
                  className={cn(control, "w-full pl-8")}
                />
              </label>
              <label>
                <span className="sr-only">按角色筛选</span>
                <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className={cn(control, "cursor-pointer pr-8")}>
                  <option value="all">全部角色</option>
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <ul className="divide-y divide-line overflow-hidden rounded-panel border border-line bg-surface">
              {filtered.length === 0 && <li className="p-6 text-center text-xs text-fg-muted">没有符合条件的成员</li>}
              {filtered.map((m) => {
                const role = roleById.get(m.roleId);
                return (
                  <li key={m.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                    <Avatar member={m} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-medium text-fg">
                        {m.name}
                        {m.isSelf && <span className="ml-1.5 text-[10px] font-normal text-fg-muted">（你）</span>}
                      </span>
                      <span className="block truncate text-[11px] text-fg-muted">
                        {m.email}
                        {m.lastActive && ` · ${m.lastActive}`}
                      </span>
                    </span>
                    {role?.locked || !onRoleChange || m.isSelf ? (
                      <span className="rounded-badge bg-well px-2 py-1 text-[11px] text-fg-secondary">{role?.name ?? m.roleId}</span>
                    ) : (
                      <label>
                        <span className="sr-only">{m.name} 的角色</span>
                        <select
                          value={m.roleId}
                          onChange={(e) => onRoleChange(m.id, e.target.value)}
                          className={cn(control, "h-8 cursor-pointer pr-7")}
                        >
                          {assignable.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.name}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    {onRemoveMember && !m.isSelf && !role?.locked && (
                      <button
                        type="button"
                        onClick={() => setRemoving(m)}
                        aria-label={`移除 ${m.name}`}
                        className={cn(ghost, "text-danger [@media(hover:hover)_and_(pointer:fine)]:hover:bg-danger-soft")}
                      >
                        移除
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </TabsContent>

          <TabsContent value="invites">
            <ul className="divide-y divide-line overflow-hidden rounded-panel border border-line bg-surface">
              {invites.length === 0 && <li className="p-6 text-center text-xs text-fg-muted">没有待接受的邀请</li>}
              {invites.map((inv) => (
                <li key={inv.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-mono-num text-xs text-fg">{inv.email}</span>
                    <span className="block text-[11px] text-fg-muted">
                      {roleById.get(inv.roleId)?.name ?? inv.roleId} · {inv.expired ? `已过期（${inv.sentAt} 发送）` : `${inv.sentAt} 发送`}
                    </span>
                  </span>
                  {onResendInvite && (
                    <button
                      type="button"
                      onClick={() => onResendInvite(inv.id)}
                      aria-label={`重新发送给 ${inv.email}`}
                      className={cn(ghost, "text-fg-secondary [@media(hover:hover)_and_(pointer:fine)]:hover:bg-well [@media(hover:hover)_and_(pointer:fine)]:hover:text-fg")}
                    >
                      重新发送
                    </button>
                  )}
                  {onRevokeInvite && (
                    <button
                      type="button"
                      onClick={() => onRevokeInvite(inv.id)}
                      aria-label={`撤回给 ${inv.email} 的邀请`}
                      className={cn(ghost, "text-danger [@media(hover:hover)_and_(pointer:fine)]:hover:bg-danger-soft")}
                    >
                      撤回
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </TabsContent>

          <TabsContent value="roles">
            <div
              role="region"
              aria-label="角色权限矩阵，可横向滚动"
              tabIndex={0}
              className="w-full min-w-0 overflow-x-auto overscroll-x-contain rounded-panel border border-line bg-surface outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <table className="w-full min-w-[560px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-line bg-surface-2/40">
                    <th scope="col" className="sticky left-0 z-[1] w-[40%] bg-surface px-4 py-3 font-medium text-fg-muted">
                      权限
                    </th>
                    {roles.map((r) => (
                      <th key={r.id} scope="col" className="px-3 py-3 text-center font-medium text-fg">
                        <span className="block">{r.name}</span>
                        {r.locked && <span className="block text-[10px] font-normal text-fg-muted">不可修改</span>}
                      </th>
                    ))}
                  </tr>
                </thead>
                {groupedPermissions.map((g, gi) => (
                  <tbody key={g.group ?? `g-${gi}`}>
                    {g.group && (
                      <tr className="bg-surface-2/60">
                        <th scope="colgroup" colSpan={roles.length + 1} className="px-4 py-1.5 font-mono-num text-[10px] font-medium text-fg-muted">
                          {g.group}
                        </th>
                      </tr>
                    )}
                    {g.items.map((p) => (
                      <tr key={p.id} className="border-b border-line last:border-b-0">
                        <th scope="row" className="sticky left-0 z-[1] bg-surface px-4 py-2.5 font-normal">
                          <span className="block text-fg">{p.label}</span>
                          {p.description && <span className="block text-[11px] text-fg-muted">{p.description}</span>}
                        </th>
                        {roles.map((r) => {
                          const on = (grants[r.id] ?? []).includes(p.id);
                          return (
                            <td key={r.id} className="px-3 py-2.5 text-center">
                              <Switch
                                size="sm"
                                checked={on}
                                disabled={r.locked}
                                aria-label={`${r.name}：${p.label}`}
                                onCheckedChange={(checked) => toggleGrant(r.id, p.id, checked)}
                                className="align-middle"
                              />
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                ))}
              </table>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <AlertDialog open={removing !== null} onOpenChange={(open) => !open && !removeBusy && setRemoving(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>移除 {removing?.name}？</AlertDialogTitle>
            <AlertDialogDescription>
              {removing
                ? typeof removeDescription === "function"
                  ? removeDescription(removing)
                  : (removeDescription ?? `${removing.email} 将失去这个工作区的访问权限，其创建的项目会保留。`)
                : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={removeBusy}>保留成员</AlertDialogCancel>
            <button
              type="button"
              onClick={confirmRemove}
              disabled={removeBusy}
              aria-busy={removeBusy || undefined}
              className={cn(alertDialogActionVariants({ intent: "danger" }), "gap-1.5")}
            >
              {removeBusy && <Loader2 aria-hidden="true" className="size-3.5 animate-spin motion-reduce:animate-none" />}
              {removeBusy ? "处理中" : "确认移除"}
            </button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
