"use client";

import * as React from "react";
import { NavbarBlock } from "./component";

const SECTIONS = [
  { id: "workspace", title: "工作台", text: "需求、设计稿和代码评审放在同一个页面里，改动随时能追溯。" },
  { id: "flows", title: "自动化", text: "把每周重复的整理、通知和归档串成节点，跑完会留下记录。" },
  { id: "pricing", title: "定价", text: "按席位计费，年付和按月都可以，随时增减人数。" },
];

/** 演示自带一段可滚动的示意页面，往下滚能看到导航栏收窄 */
export function NavbarBlockDemo({ compact = false }: { compact?: boolean }) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  return (
    <div className="w-full bg-canvas">
      <div
        ref={scrollRef}
        tabIndex={0}
        aria-label="示意页面"
        className={compact ? "relative h-[260px] overflow-y-auto" : "relative h-[440px] overflow-y-auto"}
      >
        <NavbarBlock scrollContainer={scrollRef} />
        <div className="mx-auto max-w-6xl px-4 pb-24 pt-14">
          <p className="mb-3 font-mono-num text-[11px] text-fg-muted">往下滚一点，导航栏会收窄</p>
          <h2 className="max-w-xl text-balance text-3xl font-semibold tracking-tight text-fg">需求、设计和代码，放在同一处。</h2>
          <div className="mt-12 grid gap-4 @container">
            {SECTIONS.map((s) => (
              <section key={s.id} id={s.id} className="rounded-panel border border-line bg-surface p-6">
                <h3 className="text-sm font-semibold text-fg">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fg-secondary">{s.text}</p>
                <div aria-hidden="true" className="mt-5 h-28 rounded-well bg-well" />
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
