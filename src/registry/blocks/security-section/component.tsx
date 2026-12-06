"use client";

import * as React from "react";
import { DatabaseBackup, FileDown, FileText, KeyRound, Lock, ScrollText, ShieldCheck, UserCog } from "lucide-react";
import { cn } from "@/lib/cn";
import { UptimeBar, type UptimeDay } from "@/registry/motion/uptime-bar/component";

export interface SecurityMeasure {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

export interface SecurityStatus {
  label: string;
  data: UptimeDay[];
}

export interface SecurityDocument {
  label: string;
  href: string;
  /** 文件类型和大小，例如「PDF · 1.2 MB」 */
  meta?: string;
  /** 卡片里的一句说明 */
  description?: string;
}

export interface SecuritySectionProps extends Omit<React.ComponentPropsWithRef<"section">, "title"> {
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  headingAs?: "h2" | "h3";
  /** 安全措施，不传用示例 */
  measures?: SecurityMeasure[];
  /** 服务状态（近 90 天可用率），不传用示例，传 null 不显示 */
  status?: SecurityStatus | null;
  /** 白皮书下载，不传用示例，传 null 不显示 */
  document?: SecurityDocument | null;
}

export const DEFAULT_SECURITY_MEASURES: SecurityMeasure[] = [
  { id: "encrypt", title: "传输与存储加密", description: "所有连接走加密通道，落盘数据按租户分开加密。", icon: <Lock /> },
  { id: "access", title: "最小权限", description: "成员只拿到工作需要的权限，管理员操作要二次确认。", icon: <UserCog /> },
  { id: "audit", title: "操作留痕", description: "登录、导出和权限变更都有记录，可以按人按时间查。", icon: <ScrollText /> },
  { id: "backup", title: "异地备份", description: "每天两次备份到另一个地区，每季度做一次恢复演练。", icon: <DatabaseBackup /> },
  { id: "keys", title: "密钥轮换", description: "访问密钥定期更换，离职成员的密钥当天作废。", icon: <KeyRound /> },
  { id: "review", title: "上线前检查", description: "每次发布前做依赖扫描和权限检查，有问题就不发布。", icon: <ShieldCheck /> },
];

function buildDemoUptime(): UptimeDay[] {
  const end = Date.parse("2026-12-02T00:00:00Z");
  const days: UptimeDay[] = [];
  for (let i = 89; i >= 0; i--) {
    const d = new Date(end - i * 86_400_000);
    const label = `${d.getUTCMonth() + 1} 月 ${d.getUTCDate()} 日`;
    let status: UptimeDay["status"] = "operational";
    let note: string | undefined;
    if (i === 52) [status, note] = ["degraded", "部分地区访问变慢 14 分钟"];
    else if (i === 23) [status, note] = ["maintenance", "计划内升级，提前三天通知"];
    days.push({ id: d.toISOString().slice(0, 10), label, status, note });
  }
  return days;
}

export const DEFAULT_SECURITY_STATUS: SecurityStatus = { label: "核心服务 · 近 90 天", data: buildDemoUptime() };

export const DEFAULT_SECURITY_DOCUMENT: SecurityDocument = {
  label: "下载安全白皮书",
  href: "#security-whitepaper",
  meta: "PDF · 1.2 MB",
};

/** 分节通则的标题区 */
function SectionHeader({
  eyebrow,
  title,
  description,
  headingAs: Heading = "h2",
}: Pick<SecuritySectionProps, "eyebrow" | "title" | "description" | "headingAs">) {
  if (!eyebrow && !title && !description) return null;
  return (
    <header className="mx-auto mb-10 max-w-2xl text-center">
      {eyebrow && <p className="mb-3 font-mono-num text-[11px] text-fg-muted">{eyebrow}</p>}
      {title && <Heading className="text-balance text-2xl font-semibold tracking-tight text-fg @2xl:text-3xl">{title}</Heading>}
      {description && <p className="mt-3 text-pretty text-sm leading-relaxed text-fg-secondary">{description}</p>}
    </header>
  );
}

/**
 * 安全与信任分节：上面是安全措施方格，下面是服务状态和白皮书下载。
 * 只写做法，不写具体认证名。
 */
export function SecuritySection({
  eyebrow,
  title = "数据交给我们，会这样被保护。",
  description,
  headingAs,
  measures = DEFAULT_SECURITY_MEASURES,
  status = DEFAULT_SECURITY_STATUS,
  document = DEFAULT_SECURITY_DOCUMENT,
  className,
  ...props
}: SecuritySectionProps) {
  const hasBottom = Boolean(status || document);
  const ItemHeading = headingAs === "h3" ? "h4" : "h3";
  return (
    <section data-slot="security-section" className={cn("@container w-full", className)} {...props}>
      <div className="mx-auto max-w-6xl px-4 py-14 @3xl:py-20">
        <SectionHeader eyebrow={eyebrow} title={title} description={description} headingAs={headingAs} />

        {measures.length > 0 && (
          <ul className="grid grid-cols-1 gap-3 @md:grid-cols-2 @3xl:grid-cols-3">
            {measures.map((m) => (
              <li key={m.id} className="rounded-panel border border-line bg-surface p-5">
                <span aria-hidden="true" className="inline-flex size-9 items-center justify-center rounded-well bg-well text-fg-secondary [&_svg]:size-4">
                  {m.icon}
                </span>
                <ItemHeading className="mt-4 text-sm font-medium text-fg">{m.title}</ItemHeading>
                <p className="mt-1 text-xs leading-relaxed text-fg-secondary">{m.description}</p>
              </li>
            ))}
          </ul>
        )}

        {hasBottom && (
          <div className={cn("mt-3 grid gap-3", status && document && "@3xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]")}>
            {status && (
              <div data-slot="security-status" className="min-w-0 rounded-panel border border-line bg-surface p-5">
                <UptimeBar title={status.label} data={status.data} />
              </div>
            )}
            {document && (
              <div className="flex flex-col rounded-panel border border-line bg-surface p-5">
                <span aria-hidden="true" className="inline-flex size-9 items-center justify-center rounded-well bg-well text-fg-secondary">
                  <FileText className="size-4" />
                </span>
                {document.description && <p className="mt-4 text-xs leading-relaxed text-fg-secondary">{document.description}</p>}
                <a
                  href={document.href}
                  download={document.href.startsWith("#") ? undefined : true}
                  className="ui-focus-ring mt-4 inline-flex items-center justify-between gap-3 rounded-control border border-line px-3 py-2.5 text-sm font-medium text-fg transition-colors hover:border-line-strong hover:bg-well motion-reduce:transition-none"
                >
                  <span className="min-w-0">
                    <span className="block">{document.label}</span>
                    {document.meta && <span className="block font-mono-num text-[11px] font-normal text-fg-muted">{document.meta}</span>}
                  </span>
                  <FileDown className="size-4 shrink-0 text-fg-muted" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
