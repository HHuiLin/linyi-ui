"use client";

import * as React from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";
import { Avatar, AvatarFallback, AvatarImage } from "@/registry/ui/avatar/component";

export interface TeamMemberLink {
  label: string;
  href: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  /** 对应 `departments` 里的 id */
  department: string;
  bio?: string;
  links?: TeamMemberLink[];
  /** 不传时头像显示姓名第一个字 */
  avatarSrc?: string;
}

export interface TeamDepartment {
  id: string;
  label: string;
}

export interface TeamSectionProps extends Omit<React.ComponentPropsWithRef<"section">, "title"> {
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  headingAs?: "h2" | "h3";
  /** 成员，不传用示例成员 */
  members?: TeamMember[];
  /** 部门筛选；不传时按示例部门，传空数组不显示筛选 */
  departments?: TeamDepartment[];
  emptyText?: string;
}

export const DEFAULT_TEAM_DEPARTMENTS: TeamDepartment[] = [
  { id: "design", label: "设计" },
  { id: "eng", label: "工程" },
  { id: "ops", label: "运营" },
];

export const DEFAULT_TEAM_MEMBERS: TeamMember[] = [
  { id: "lin", name: "林青", role: "设计负责人", department: "design", bio: "做了十年界面，管组件的样子和用法说明。", links: [{ label: "作品", href: "#lin" }] },
  { id: "zhou", name: "周远", role: "前端工程师", department: "eng", bio: "负责动效和无障碍，键盘能走通才算做完。", links: [{ label: "代码", href: "#zhou" }] },
  { id: "su", name: "苏禾", role: "交互设计", department: "design", bio: "从用户访谈里找问题，再画成能点的原型。" },
  { id: "chen", name: "陈默", role: "后端工程师", department: "eng", bio: "管授权、下载和更新推送。", links: [{ label: "代码", href: "#chen" }] },
  { id: "he", name: "何夕", role: "社区运营", department: "ops", bio: "回答问题，整理每周的更新记录。" },
  { id: "xu", name: "许然", role: "工程负责人", department: "eng", bio: "排每个版本的范围，守住发布质量。" },
  { id: "wen", name: "温言", role: "文档编辑", department: "ops", bio: "把用法写成三句话能看懂的样子。" },
  { id: "qiao", name: "乔木", role: "视觉设计", department: "design", bio: "调颜色和字体，管深浅两套主题。" },
];

/** 分节通则的标题区 */
function SectionHeader({
  eyebrow,
  title,
  description,
  headingAs: Heading = "h2",
}: Pick<TeamSectionProps, "eyebrow" | "title" | "description" | "headingAs">) {
  if (!eyebrow && !title && !description) return null;
  return (
    <header className="mx-auto mb-10 max-w-2xl text-center">
      {eyebrow && <p className="mb-3 font-mono-num text-[11px] text-fg-muted">{eyebrow}</p>}
      {title && <Heading className="text-balance text-2xl font-semibold tracking-tight text-fg @2xl:text-3xl">{title}</Heading>}
      {description && <p className="mt-3 text-pretty text-sm leading-relaxed text-fg-secondary">{description}</p>}
    </header>
  );
}

function MemberCard({ member, departmentLabel }: { member: TeamMember; departmentLabel?: string }) {
  const [open, setOpen] = React.useState(false);
  const nameId = React.useId();
  const detailId = React.useId();
  const hasDetail = Boolean(member.bio || member.links?.length);
  /** 收起时行高为 0，不占位置；悬停、聚焦或点开时展开，只撑高这一张卡 */
  const reveal =
    "group-hover/member:grid-rows-[1fr] group-hover/member:opacity-100 group-focus-within/member:grid-rows-[1fr] group-focus-within/member:opacity-100 group-data-[open=true]/member:grid-rows-[1fr] group-data-[open=true]/member:opacity-100";

  return (
    <article
      aria-labelledby={nameId}
      data-open={open ? "true" : "false"}
      onClick={hasDetail ? () => setOpen((v) => !v) : undefined}
      className={cn(
        "group/member relative flex flex-col rounded-panel border border-line bg-surface p-5 transition-colors motion-reduce:transition-none",
        hasDetail && "cursor-pointer hover:border-line-strong data-[open=true]:border-line-strong"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <Avatar size="lg" tone="well">
          {member.avatarSrc && <AvatarImage src={member.avatarSrc} alt="" />}
          <AvatarFallback>{Array.from(member.name)[0]}</AvatarFallback>
        </Avatar>
        {departmentLabel && <span className="rounded-pill border border-line px-2 py-0.5 text-[11px] text-fg-muted">{departmentLabel}</span>}
      </div>
      <h3 id={nameId} className="mt-4 text-sm font-medium text-fg">
        {member.name}
      </h3>
      <p className={cn("text-xs text-fg-secondary", hasDetail && "pr-8")}>{member.role}</p>

      {hasDetail && (
        <>
          <div
            id={detailId}
            className={cn(
              "grid grid-rows-[0fr] opacity-0",
              "transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
              reveal
            )}
          >
            <div className="-mx-1 min-h-0 overflow-hidden px-1">
              <div className="mt-3 border-t border-line pb-1 pt-3">
                {member.bio && <p className="text-xs leading-relaxed text-fg-secondary">{member.bio}</p>}
                {member.links && member.links.length > 0 && (
                  <ul className="mt-2 flex flex-wrap gap-3">
                    {member.links.map((link) => (
                      <li key={link.href}>
                        <a
                          href={link.href}
                          onClick={(e) => e.stopPropagation()}
                          className="ui-focus-ring inline-flex items-center gap-0.5 rounded-control text-xs font-medium text-fg hover:underline"
                        >
                          {link.label}
                          <ArrowUpRight className="size-3" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            aria-label={`${member.name}的简介`}
            aria-expanded={open}
            aria-controls={detailId}
            onClick={(e) => {
              e.stopPropagation();
              setOpen((v) => !v);
            }}
            className="ui-focus-ring absolute bottom-3 right-3 inline-flex size-7 items-center justify-center rounded-pill text-fg-muted transition-colors hover:bg-well hover:text-fg"
          >
            <ChevronDown
              aria-hidden="true"
              className="size-3.5 transition-transform duration-200 group-data-[open=true]/member:rotate-180 motion-reduce:transition-none"
            />
          </button>
        </>
      )}
    </article>
  );
}

/**
 * 团队分节：成员卡按部门筛选；悬停、聚焦或点按卡片时显示简介和链接。
 * 没有头像图时用姓名第一个字。
 */
export function TeamSection({
  eyebrow = "团队",
  title = "这些组件，出自这八个人。",
  description = "分在设计、工程和运营三组。点开卡片，能看到每个人在管什么。",
  headingAs,
  members = DEFAULT_TEAM_MEMBERS,
  departments = members === DEFAULT_TEAM_MEMBERS ? DEFAULT_TEAM_DEPARTMENTS : [],
  emptyText = "这个部门还没有成员",
  className,
  ...props
}: TeamSectionProps) {
  const [department, setDepartment] = React.useState("all");
  const listId = React.useId();
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const labels = React.useMemo(() => new Map(departments.map((d) => [d.id, d.label])), [departments]);

  const visible = members.filter((m) => department === "all" || m.department === department);
  const tabs = departments.length > 0 ? [{ id: "all", label: "全部" }, ...departments] : [];
  const countOf = (id: string) => (id === "all" ? members.length : members.filter((m) => m.department === id).length);

  const onTabKeyDown = (event: React.KeyboardEvent, index: number) => {
    const last = tabs.length - 1;
    const next =
      event.key === "ArrowRight" ? (index === last ? 0 : index + 1)
      : event.key === "ArrowLeft" ? (index === 0 ? last : index - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : -1;
    if (next < 0) return;
    event.preventDefault();
    setDepartment(tabs[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <section data-slot="team-section" className={cn("@container w-full", className)} {...props}>
      <div className="mx-auto max-w-6xl px-4 py-14 @3xl:py-20">
        <SectionHeader eyebrow={eyebrow} title={title} description={description} headingAs={headingAs} />

        {tabs.length > 0 && (
          <div
            role="tablist"
            aria-label="部门"
            className="-mx-1 mb-6 flex justify-start gap-1 overflow-x-auto px-1 py-0.5 [scrollbar-width:none] @2xl:justify-center [&::-webkit-scrollbar]:hidden"
          >
            {tabs.map((tab, index) => {
              const selected = tab.id === department;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={listId}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setDepartment(tab.id)}
                  onKeyDown={(e) => onTabKeyDown(e, index)}
                  className={cn(
                    "ui-focus-ring inline-flex h-8 shrink-0 items-center gap-1.5 rounded-pill border px-3 text-xs transition-colors motion-reduce:transition-none",
                    selected
                      ? "border-fg bg-fg text-canvas"
                      : "border-line bg-surface text-fg-secondary hover:border-line-strong hover:text-fg"
                  )}
                >
                  {tab.label}
                  <span aria-hidden="true" className={cn("font-mono-num text-[10px]", selected ? "text-canvas/70" : "text-fg-muted")}>
                    {countOf(tab.id)}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <p className="sr-only" aria-live="polite">
          共 {visible.length} 人
        </p>

        <div id={listId} role={tabs.length > 0 ? "tabpanel" : undefined}>
          {visible.length > 0 ? (
            <div className="grid grid-cols-2 items-start gap-3 @3xl:grid-cols-4">
              {visible.map((member) => (
                <MemberCard key={member.id} member={member} departmentLabel={labels.get(member.department)} />
              ))}
            </div>
          ) : (
            <div className="rounded-panel border border-dashed border-line p-8 text-center">
              <p className="text-sm text-fg-secondary">{emptyText}</p>
              <button
                type="button"
                onClick={() => setDepartment("all")}
                className="ui-focus-ring mt-3 rounded-control text-sm font-medium text-accent hover:underline"
              >
                查看全部
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
