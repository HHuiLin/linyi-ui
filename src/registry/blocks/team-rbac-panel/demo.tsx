"use client";

import * as React from "react";
import { TeamRbacPanel, type RoleGrants, type TeamInvite, type TeamMember } from "./component";

const ROLES = [
  { id: "owner", name: "所有者", locked: true },
  { id: "admin", name: "管理员" },
  { id: "editor", name: "编辑者" },
  { id: "viewer", name: "访客" },
];

const PERMISSIONS = [
  { id: "project.view", label: "查看项目", group: "项目" },
  { id: "project.edit", label: "编辑与发布", group: "项目" },
  { id: "project.delete", label: "删除项目", description: "删除后 30 天内可恢复", group: "项目" },
  { id: "member.invite", label: "邀请成员", group: "成员" },
  { id: "member.role", label: "调整角色", group: "成员" },
  { id: "billing.view", label: "查看账单", group: "账单与安全" },
  { id: "billing.manage", label: "管理支付方式", group: "账单与安全" },
  { id: "audit.view", label: "查看审计日志", group: "账单与安全" },
];

const ALL = PERMISSIONS.map((p) => p.id);
const GRANTS: RoleGrants = {
  owner: ALL,
  admin: ALL.filter((id) => id !== "billing.manage"),
  editor: ["project.view", "project.edit", "member.invite"],
  viewer: ["project.view"],
};

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export function TeamRbacPanelDemo({ compact = false }: { compact?: boolean }) {
  const [members, setMembers] = React.useState<TeamMember[]>([
    { id: "m1", name: "林一", email: "lin@example.com", roleId: "owner", lastActive: "在线", isSelf: true },
    { id: "m2", name: "陈澈", email: "chen@example.com", roleId: "admin", lastActive: "2 小时前" },
    { id: "m3", name: "周明", email: "zhou@example.com", roleId: "editor", lastActive: "昨天" },
    { id: "m4", name: "许棠", email: "xu@example.com", roleId: "editor", lastActive: "3 天前" },
    { id: "m5", name: "宋岚", email: "song@example.com", roleId: "viewer", lastActive: "上周" },
  ]);
  const [invites, setInvites] = React.useState<TeamInvite[]>([
    { id: "i1", email: "he@example.com", roleId: "editor", sentAt: "11 月 28 日" },
    { id: "i2", email: "gu@example.com", roleId: "viewer", sentAt: "11 月 10 日", expired: true },
  ]);
  const [grants, setGrants] = React.useState(GRANTS);

  return (
    <div className={compact ? "h-[420px] w-full overflow-y-auto bg-canvas" : "w-full bg-canvas"}>
      <TeamRbacPanel
        members={members}
        roles={ROLES}
        permissions={PERMISSIONS}
        invites={invites}
        grants={grants}
        onGrantsChange={(next) => setGrants(next)}
        onInvite={async (email, roleId) => {
          await wait(700);
          if (email.endsWith("@blocked.test")) throw new Error("该域名不在工作区允许的邮箱域名内");
          setInvites((list) => [{ id: `i-${Date.now()}`, email, roleId, sentAt: "刚刚" }, ...list]);
        }}
        onRoleChange={(id, roleId) => setMembers((list) => list.map((m) => (m.id === id ? { ...m, roleId } : m)))}
        onRemoveMember={async (id) => {
          await wait(600);
          setMembers((list) => list.filter((m) => m.id !== id));
        }}
        onResendInvite={(id) =>
          setInvites((list) => list.map((i) => (i.id === id ? { ...i, sentAt: "刚刚", expired: false } : i)))
        }
        onRevokeInvite={(id) => setInvites((list) => list.filter((i) => i.id !== id))}
      />
    </div>
  );
}
