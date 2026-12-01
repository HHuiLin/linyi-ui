"use client";

import * as React from "react";
import { HeroShowcaseScroll } from "./component";

const KPIS = [
  { label: "本周部署", value: "1,284" },
  { label: "平均构建", value: "42s" },
  { label: "失败回滚", value: "3" },
];

const BARS = [38, 52, 46, 64, 58, 72, 66, 80, 74, 88, 82, 94];

function DashboardScreen() {
  return (
    <div className="grid gap-3 bg-canvas p-3 sm:grid-cols-[150px_1fr]">
      <nav aria-label="演示导航" className="hidden space-y-1 rounded-well border border-line bg-surface p-2 text-xs sm:block">
        {["概览", "部署", "日志", "设置"].map((item, i) => (
          <div
            key={item}
            className={`rounded-[8px] px-2.5 py-1.5 ${i === 0 ? "bg-well font-medium text-fg" : "text-fg-secondary"}`}
          >
            {item}
          </div>
        ))}
      </nav>
      <div className="space-y-3">
        <div className="grid grid-cols-3 gap-2">
          {KPIS.map((kpi) => (
            <div key={kpi.label} className="rounded-well border border-line bg-surface p-2.5">
              <div className="text-[11px] text-fg-muted">{kpi.label}</div>
              <div className="mt-1 font-mono-num text-sm font-semibold text-fg sm:text-base">{kpi.value}</div>
            </div>
          ))}
        </div>
        <div className="rounded-well border border-line bg-surface p-3">
          <div className="mb-3 flex items-center justify-between text-[11px] text-fg-muted">
            <span>近 12 周部署次数</span>
            <span className="font-mono-num">+18%</span>
          </div>
          <div aria-hidden="true" className="flex h-28 items-end gap-1.5">
            {BARS.map((h, i) => (
              <div
                key={i}
                className="flex-1 origin-bottom rounded-t-[4px] bg-accent"
                style={{ transform: `scaleY(${h / 100})`, height: "100%", opacity: 0.45 + (i / BARS.length) * 0.55 }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function HeroShowcaseScrollDemo({ compact = false }: { compact?: boolean }) {
  const scroller = React.useRef<HTMLDivElement | null>(null);
  const [notice, setNotice] = React.useState("");

  return (
    <div
      ref={scroller}
      tabIndex={0}
      aria-label="视差舞台首屏演示，可在区域内滚动"
      className={`w-full overflow-y-auto overscroll-contain bg-canvas outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${compact ? "h-[420px]" : "h-[640px]"}`}
    >
      <HeroShowcaseScroll
        container={scroller}
        badge="v3.0 · 部署面板"
        title="把每一次发布都放在眼前"
        description="构建、预览与回滚记录集中在一块面板里，团队按分支查看状态，出问题时一步回到上个版本。"
        primaryAction={{ label: "开始使用", onClick: () => setNotice("已点击开始使用") }}
        secondaryAction={{ label: "查看文档", onClick: () => setNotice("已点击查看文档") }}
        stageUrl="app.example.com/deploys"
        stageLabel="部署面板界面预览"
      >
        <DashboardScreen />
      </HeroShowcaseScroll>
      <p role="status" aria-live="polite" className="sr-only">
        {notice}
      </p>
      <div aria-hidden="true" className="h-48" />
    </div>
  );
}
