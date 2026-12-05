"use client";

import * as React from "react";
import { Check, Circle, Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

export interface StepItem {
  id: string;
  title: string;
  description: string;
  /** 右侧演示面板 */
  panel: React.ReactNode;
}

export interface StepsSectionProps extends Omit<React.ComponentPropsWithRef<"section">, "title"> {
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  headingAs?: "h2" | "h3";
  /** 步骤，不传用示例步骤 */
  steps?: StepItem[];
  /** 首次渲染时选中的步骤，默认第一步 */
  defaultStepId?: string;
  onStepChange?: (id: string) => void;
}

function PanelFrame({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col">
      <p className="mb-3 font-mono-num text-[11px] text-fg-muted">{label}</p>
      <div className="flex-1 rounded-well border border-line bg-canvas p-4">{children}</div>
    </div>
  );
}

export const DEFAULT_STEPS: StepItem[] = [
  {
    id: "install",
    title: "装上命令行",
    description: "在项目根目录跑一行命令，组件按需拷进你的仓库。",
    panel: (
      <PanelFrame label="终端">
        <pre className="font-mono-num text-xs leading-6 text-fg-secondary">
          <span className="text-fg-muted">$ </span>
          <span className="text-fg">npx yunqi add faq-section</span>
          {"\n"}
          <span className="text-success">✓</span> 已写入 components/faq-section.tsx
          {"\n"}
          <span className="text-success">✓</span> 已安装依赖 2 个
        </pre>
      </PanelFrame>
    ),
  },
  {
    id: "theme",
    title: "换成你的主题",
    description: "改几个语义颜色和圆角，所有组件一起跟着变。",
    panel: (
      <PanelFrame label="主题">
        <ul className="space-y-2 text-xs">
          {[
            ["强调色", "bg-accent"],
            ["正文", "bg-fg"],
            ["描边", "bg-line-strong"],
            ["底色", "bg-well"],
          ].map(([name, swatch]) => (
            <li key={name} className="flex items-center justify-between rounded-control border border-line bg-surface px-3 py-2">
              <span className="text-fg-secondary">{name}</span>
              <span aria-hidden="true" className={cn("size-4 rounded-pill border border-line", swatch)} />
            </li>
          ))}
        </ul>
      </PanelFrame>
    ),
  },
  {
    id: "ship",
    title: "发布上线",
    description: "推到主分支后自动构建，几分钟后就能在线上看到。",
    panel: (
      <PanelFrame label="部署">
        <ul className="space-y-2 text-xs">
          <li className="flex items-center gap-2 text-fg-secondary">
            <Check className="size-3.5 text-success" aria-hidden="true" />
            安装依赖
          </li>
          <li className="flex items-center gap-2 text-fg-secondary">
            <Check className="size-3.5 text-success" aria-hidden="true" />
            构建页面
          </li>
          <li className="flex items-center gap-2 text-fg">
            <Loader2 className="size-3.5 animate-spin text-accent motion-reduce:animate-none" aria-hidden="true" />
            上传到边缘节点
          </li>
          <li className="flex items-center gap-2 text-fg-muted">
            <Circle className="size-3.5" aria-hidden="true" />
            切换线上版本
          </li>
        </ul>
      </PanelFrame>
    ),
  },
];

/** 分节通则的标题区（左栏版：不居中） */
function SectionHeader({
  eyebrow,
  title,
  description,
  headingAs: Heading = "h2",
}: Pick<StepsSectionProps, "eyebrow" | "title" | "description" | "headingAs">) {
  if (!eyebrow && !title && !description) return null;
  return (
    <header className="mb-8 max-w-2xl">
      {eyebrow && <p className="mb-3 font-mono-num text-[11px] text-fg-muted">{eyebrow}</p>}
      {title && <Heading className="text-balance text-2xl font-semibold tracking-tight text-fg @2xl:text-3xl">{title}</Heading>}
      {description && <p className="mt-3 text-pretty text-sm leading-relaxed text-fg-secondary">{description}</p>}
    </header>
  );
}

/**
 * 使用步骤分节：左边竖排步骤，右边跟着换演示面板。
 * 竖向 tablist，上下方向键、Home、End 切换；不自动轮播。
 */
export function StepsSection({
  eyebrow = "上手",
  title = "装好、换肤、上线，就这三步。",
  description = "点左边的步骤，右边换成那一步的样子。",
  headingAs,
  steps = DEFAULT_STEPS,
  defaultStepId,
  onStepChange,
  className,
  ...props
}: StepsSectionProps) {
  const [activeId, setActiveId] = React.useState(defaultStepId ?? steps[0]?.id);
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const baseId = React.useId();
  const activeIndex = Math.max(0, steps.findIndex((s) => s.id === activeId));
  const progress = steps.length > 1 ? activeIndex / (steps.length - 1) : 1;

  const select = (index: number, focus = false) => {
    const step = steps[index];
    if (!step) return;
    if (step.id !== activeId) {
      setActiveId(step.id);
      onStepChange?.(step.id);
    }
    if (focus) tabRefs.current[index]?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    const last = steps.length - 1;
    const next =
      event.key === "ArrowDown" ? (index === last ? 0 : index + 1)
      : event.key === "ArrowUp" ? (index === 0 ? last : index - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : -1;
    if (next < 0) return;
    event.preventDefault();
    select(next, true);
  };

  const active = steps[activeIndex];

  return (
    <section data-slot="steps-section" className={cn("@container w-full", className)} {...props}>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 @3xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @3xl:gap-12 @3xl:py-20">
        <div>
          <SectionHeader eyebrow={eyebrow} title={title} description={description} headingAs={headingAs} />

          <div className="relative">
            <div aria-hidden="true" className="absolute bottom-5 left-[15px] top-5 w-px bg-line">
              <div
                data-progress={Number(progress.toFixed(3))}
                className="w-full bg-accent transition-[height] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                style={{ height: `${progress * 100}%` }}
              />
            </div>
            <div role="tablist" aria-orientation="vertical" aria-label="使用步骤" className="relative space-y-1">
              {steps.map((step, index) => {
                const selected = index === activeIndex;
                const done = index < activeIndex;
                return (
                  <button
                    key={step.id}
                    ref={(el) => {
                      tabRefs.current[index] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`${baseId}-tab-${step.id}`}
                    aria-selected={selected}
                    aria-controls={`${baseId}-panel`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => select(index)}
                    onKeyDown={(e) => onKeyDown(e, index)}
                    className={cn(
                      "ui-focus-ring group flex w-full gap-4 rounded-panel p-2 pr-4 text-left transition-colors motion-reduce:transition-none",
                      selected ? "bg-surface" : "hover:bg-surface/60"
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "relative z-[1] inline-flex size-[30px] shrink-0 items-center justify-center rounded-pill border font-mono-num text-[11px]",
                        selected
                          ? "border-accent bg-accent text-accent-fg"
                          : done
                            ? "border-accent bg-surface text-accent"
                            : "border-line bg-canvas text-fg-muted"
                      )}
                    >
                      {done ? <Check className="size-3.5" /> : index + 1}
                    </span>
                    <span className="min-w-0 py-1">
                      <span className="block font-mono-num text-[11px] text-fg-muted">第 {index + 1} 步</span>
                      <span className={cn("mt-0.5 block text-sm font-medium", selected ? "text-fg" : "text-fg-secondary")}>{step.title}</span>
                      <span className="mt-1 block text-xs leading-relaxed text-fg-muted">{step.description}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div
          role="tabpanel"
          id={`${baseId}-panel`}
          aria-labelledby={active ? `${baseId}-tab-${active.id}` : undefined}
          tabIndex={0}
          className="ui-focus-ring min-h-[280px] rounded-panel border border-line bg-surface p-5 @3xl:p-6"
        >
          {active?.panel}
        </div>
      </div>
    </section>
  );
}
