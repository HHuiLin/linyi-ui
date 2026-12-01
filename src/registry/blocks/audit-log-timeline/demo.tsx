"use client";

import * as React from "react";
import { AuditLogTimeline, type AuditEntry } from "./component";

const ACTIONS = [
  { id: "member.invite", label: "邀请成员", tone: "success" as const },
  { id: "role.update", label: "调整角色", tone: "warning" as const },
  { id: "project.delete", label: "删除项目", tone: "danger" as const },
  { id: "key.rotate", label: "轮换密钥", tone: "warning" as const },
  { id: "settings.update", label: "修改设置" },
];

const LIN = { id: "u1", name: "林一" };
const CHEN = { id: "u2", name: "陈澈" };
const ZHOU = { id: "u3", name: "周明" };

const ENTRIES: AuditEntry[] = [
  { id: "evt_1021", actor: CHEN, action: "role.update", target: "成员 许棠", timestamp: "2026-12-01T10:42:18+08:00", ip: "10.2.4.18", changes: { before: { role: "访客" }, after: { role: "编辑者" } } },
  { id: "evt_1020", actor: LIN, action: "key.rotate", target: "访问密钥 ly_live_98a4", timestamp: "2026-12-01T09:15:02+08:00", ip: "10.2.4.11", changes: { before: { suffix: "d39f", expiresAt: "2027-03-01" }, after: { suffix: "7c20", expiresAt: "2027-06-01" } } },
  { id: "evt_1019", actor: ZHOU, action: "settings.update", target: "工作区 Linyi Studio", timestamp: "2026-11-30T17:30:44+08:00", ip: "172.16.0.9", changes: { before: { autoDeploy: false, region: "华东一区" }, after: { autoDeploy: true, region: "华东一区" } } },
  { id: "evt_1018", actor: CHEN, action: "member.invite", target: "he@example.com", timestamp: "2026-11-30T14:05:10+08:00", ip: "10.2.4.18", changes: { email: "he@example.com", role: "编辑者" } },
  { id: "evt_1017", actor: LIN, action: "project.delete", target: "项目 legacy-site", timestamp: "2026-11-29T20:11:37+08:00", ip: "10.2.4.11", changes: { before: { name: "legacy-site", status: "已归档" }, after: { status: "已删除", restorableUntil: "2026-12-29" } } },
  { id: "evt_1016", actor: ZHOU, action: "member.invite", target: "gu@example.com", timestamp: "2026-11-29T11:48:00+08:00", ip: "172.16.0.9" },
];

export function AuditLogTimelineDemo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? "h-[420px] w-full overflow-y-auto bg-canvas" : "w-full bg-canvas"}>
      <AuditLogTimeline entries={ENTRIES} actions={ACTIONS} />
    </div>
  );
}
