"use client";

import * as React from "react";
import { GitCompare, Rocket, ShieldCheck, Users } from "lucide-react";
import { FeatureScrollStory, type StoryFeature } from "./component";

function PanelFrame({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex aspect-[4/3] flex-col gap-3 p-4">
      <span className="text-[11px] text-fg-muted">{label}</span>
      {children}
    </div>
  );
}

function PresencePanel() {
  const people = ["林", "周", "白", "沈"];
  return (
    <PanelFrame label="协作中 · 4 人">
      <div className="flex -space-x-2">
        {people.map((p) => (
          <span key={p} className="inline-flex size-9 items-center justify-center rounded-pill border-2 border-surface bg-well text-xs font-medium text-fg">
            {p}
          </span>
        ))}
      </div>
      {["林 正在编辑「定价页」", "周 评论了「首屏标题」", "白 合并了分支 feat/footer"].map((row) => (
        <div key={row} className="rounded-well border border-line bg-well px-3 py-2 text-xs text-fg">
          {row}
        </div>
      ))}
    </PanelFrame>
  );
}

function DiffPanel() {
  const [after, setAfter] = React.useState(true);
  return (
    <PanelFrame label="版本对比">
      <div role="group" aria-label="对比版本" className="inline-flex w-fit rounded-pill border border-line bg-well p-0.5 text-xs">
        {[
          { on: false, label: "v12" },
          { on: true, label: "v13" },
        ].map((v) => (
          <button
            key={v.label}
            type="button"
            aria-pressed={after === v.on}
            onClick={() => setAfter(v.on)}
            className={`h-7 cursor-pointer rounded-pill px-3 outline-none focus-visible:ring-2 focus-visible:ring-accent ${after === v.on ? "bg-surface font-medium text-fg" : "text-fg-secondary"}`}
          >
            {v.label}
          </button>
        ))}
      </div>
      <div className="space-y-1 rounded-well border border-line bg-well p-3 font-mono-num text-[11px]">
        <div className="text-fg-muted">title: 定价</div>
        <div className={after ? "text-danger line-through opacity-70" : "text-fg"}>price: 99</div>
        {after && <div className="text-success">price: 79</div>}
        <div className="text-fg-muted">seats: 5</div>
      </div>
    </PanelFrame>
  );
}

function AccessPanel() {
  const [rules, setRules] = React.useState([
    { id: "edit", label: "成员可编辑页面", on: true },
    { id: "publish", label: "成员可发布", on: false },
    { id: "invite", label: "成员可邀请他人", on: false },
  ]);
  return (
    <PanelFrame label="权限">
      {rules.map((r) => (
        <label key={r.id} className="flex cursor-pointer items-center justify-between gap-3 rounded-well border border-line bg-well px-3 py-2 text-xs text-fg">
          {r.label}
          <input
            type="checkbox"
            checked={r.on}
            onChange={() => setRules((all) => all.map((x) => (x.id === r.id ? { ...x, on: !x.on } : x)))}
            className="size-4 accent-[var(--accent)]"
          />
        </label>
      ))}
    </PanelFrame>
  );
}

function ReleasePanel() {
  const [state, setState] = React.useState<"idle" | "done">("idle");
  return (
    <PanelFrame label="发布">
      <div className="rounded-well border border-line bg-well px-3 py-2 text-xs text-fg">预览地址已生成，检查通过 12 / 12</div>
      <button
        type="button"
        onClick={() => setState(state === "idle" ? "done" : "idle")}
        className="lg-btn lg-accent h-control-md w-fit px-4 text-xs"
      >
        {state === "idle" ? "发布到生产环境" : "撤回这次发布"}
      </button>
      <p role="status" aria-live="polite" className="text-xs text-fg-secondary">
        {state === "done" ? "已发布 v13，可在一分钟内撤回" : "尚未发布"}
      </p>
    </PanelFrame>
  );
}

const FEATURES: StoryFeature[] = [
  {
    id: "collab",
    title: "多人同时编辑",
    icon: <Users />,
    description: "同一页面可以多人一起改，光标、评论与改动实时同步。",
    points: ["改动按段落合并，不互相覆盖", "评论跟随内容移动"],
    visual: <PresencePanel />,
  },
  {
    id: "diff",
    title: "逐版本对比",
    icon: <GitCompare />,
    description: "每次保存生成一个版本，任意两个版本可以并排对比。",
    points: ["字段级高亮新增与删除", "一步回到任意历史版本"],
    visual: <DiffPanel />,
  },
  {
    id: "access",
    title: "按角色分配权限",
    icon: <ShieldCheck />,
    description: "管理员按角色决定谁能编辑、发布或邀请成员。",
    points: ["权限改动写入审计日志"],
    visual: <AccessPanel />,
  },
  {
    id: "release",
    title: "检查后再发布",
    icon: <Rocket />,
    description: "发布前自动跑完检查清单，通过后才放行；发布后一分钟内可以撤回。",
    visual: <ReleasePanel />,
  },
];

export function FeatureScrollStoryDemo({ compact = false }: { compact?: boolean }) {
  const scroller = React.useRef<HTMLDivElement | null>(null);

  return (
    <div
      ref={scroller}
      tabIndex={0}
      aria-label="吸顶特性叙事节演示，可在区域内滚动"
      className={`w-full overflow-y-auto overscroll-contain bg-canvas outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${compact ? "h-[420px]" : "h-[640px]"}`}
    >
      <FeatureScrollStory
        container={scroller}
        eyebrow="团队协作"
        title="从编辑到发布，一条线走完"
        description="四个环节对应四块面板，右侧面板里的控件都可以直接操作。"
        features={FEATURES}
        stepHeight="18rem"
      />
      <div aria-hidden="true" className="h-40" />
    </div>
  );
}
