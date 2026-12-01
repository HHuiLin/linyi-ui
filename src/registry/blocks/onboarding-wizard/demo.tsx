"use client";

import * as React from "react";
import { OnboardingWizard, type WizardStep } from "./component";

const field =
  "w-full rounded-control border border-line-strong bg-well px-3 text-xs text-fg outline-none transition-colors placeholder:text-fg-muted focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TEMPLATES = [
  { id: "blank", label: "空白项目", hint: "只带主题与基础原语" },
  { id: "dashboard", label: "数据后台", hint: "应用壳、分析看板与成员管理" },
  { id: "landing", label: "产品官网", hint: "首屏、特性叙事、定价与页脚" },
];

export function OnboardingWizardDemo({ compact = false }: { compact?: boolean }) {
  const [name, setName] = React.useState("");
  const [emails, setEmails] = React.useState("");
  const [template, setTemplate] = React.useState("dashboard");
  const [repo, setRepo] = React.useState("");
  const [runKey, setRunKey] = React.useState(0);

  const steps: WizardStep[] = [
    {
      id: "workspace",
      title: "创建工作区",
      description: "工作区名称会显示在侧栏与邀请邮件里，之后可以修改。",
      validate: () => (name.trim().length < 2 ? "工作区名称至少 2 个字" : null),
      content: (
        <label className="block space-y-1.5 text-xs">
          <span className="font-medium text-fg">工作区名称</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="例如 Linyi Studio" className={`${field} h-9`} />
        </label>
      ),
    },
    {
      id: "invite",
      title: "邀请成员",
      description: "每行一个邮箱，也可以跳过，稍后在成员页邀请。",
      optional: true,
      validate: () => {
        const list = emails.split(/\n+/).map((s) => s.trim()).filter(Boolean);
        if (list.length === 0) return "请至少填写一个邮箱，或选择跳过";
        const bad = list.find((e) => !EMAIL_RE.test(e));
        return bad ? `“${bad}” 不是有效的邮箱地址` : null;
      },
      content: (
        <label className="block space-y-1.5 text-xs">
          <span className="font-medium text-fg">成员邮箱</span>
          <textarea
            value={emails}
            onChange={(e) => setEmails(e.target.value)}
            rows={compact ? 3 : 4}
            placeholder={"chen@example.com\nzhou@example.com"}
            className={`${field} resize-none py-2 font-mono-num`}
          />
        </label>
      ),
    },
    {
      id: "template",
      title: "选择起步模板",
      content: (
        <fieldset className="space-y-2">
          <legend className="sr-only">起步模板</legend>
          {TEMPLATES.map((t) => (
            <label
              key={t.id}
              className="flex cursor-pointer items-start gap-3 rounded-well border border-line p-3 text-xs transition-colors has-[:checked]:border-accent has-[:checked]:bg-accent-soft/40 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent"
            >
              <input
                type="radio"
                name="wizard-template"
                value={t.id}
                checked={template === t.id}
                onChange={() => setTemplate(t.id)}
                className="mt-0.5 accent-[var(--accent)]"
              />
              <span>
                <span className="block font-medium text-fg">{t.label}</span>
                <span className="mt-0.5 block text-fg-muted">{t.hint}</span>
              </span>
            </label>
          ))}
        </fieldset>
      ),
    },
    {
      id: "repo",
      title: "连接代码仓库",
      description: "填写仓库地址后会检查访问权限，演示中以 linyi 开头的地址视为可访问。",
      // 模拟异步校验
      validate: () =>
        new Promise((resolve) =>
          setTimeout(() => resolve(/^linyi[\w-]*\/[\w.-]+$/.test(repo.trim()) ? null : "无法访问该仓库，请检查地址或授权"), 700)
        ),
      content: (
        <label className="block space-y-1.5 text-xs">
          <span className="font-medium text-fg">仓库地址</span>
          <input
            value={repo}
            onChange={(e) => setRepo(e.target.value)}
            placeholder="linyi-studio/console"
            className={`${field} h-9 font-mono-num`}
          />
        </label>
      ),
    },
  ];

  return (
    <div className={compact ? "h-[420px] w-full overflow-y-auto bg-canvas" : "w-full bg-canvas"}>
      <OnboardingWizard
        key={runKey}
        title="开始使用"
        description="四步完成工作区设置，大约需要 2 分钟。"
        steps={steps}
        onComplete={() => new Promise<void>((resolve) => setTimeout(resolve, 600))}
        doneContent={
          <div className="space-y-3">
            <p className="text-xs text-fg-secondary">
              {name.trim() || "工作区"} 已按“{TEMPLATES.find((t) => t.id === template)?.label}”模板创建。
            </p>
            <button
              type="button"
              onClick={() => {
                setName("");
                setEmails("");
                setRepo("");
                setRunKey((k) => k + 1);
              }}
              className="ui-btn ui-btn-default h-9 rounded-[8px] px-3.5 text-xs"
            >
              重新演示
            </button>
          </div>
        }
      />
    </div>
  );
}
