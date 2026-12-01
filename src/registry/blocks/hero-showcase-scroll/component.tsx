"use client";

import * as React from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { DeviceMockup } from "@/registry/motion/device-mockup/component";

export interface HeroShowcaseAction {
  label: string;
  /** 传入时渲染为链接 */
  href?: string;
  onClick?: () => void;
}

export interface HeroShowcaseScrollProps
  extends Omit<React.ComponentPropsWithRef<"section">, "title" | "children"> {
  /** 标题上方的版本或公告标记 */
  badge?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  primaryAction?: HeroShowcaseAction;
  secondaryAction?: HeroShowcaseAction;
  /** 标题标签层级，默认 h1 */
  headingAs?: "h1" | "h2" | "h3";
  /** 舞台屏幕里的界面内容，不传时显示无文字的骨架画面 */
  children?: React.ReactNode;
  /** 舞台浏览器地址栏文字 */
  stageUrl?: string;
  /** 舞台的读屏说明 */
  stageLabel?: string;
  /** 滚动容器；不传时跟随页面滚动 */
  container?: React.RefObject<HTMLElement | null>;
  /** 舞台起始俯仰角（度），默认 22 */
  tilt?: number;
  /** 舞台起始缩放，默认 0.9 */
  startScale?: number;
  /** 舞台起始下沉距离（像素），默认 40 */
  lift?: number;
}

function ActionButton({ action, primary }: { action: HeroShowcaseAction; primary?: boolean }) {
  const className = cn(
    "h-10 px-5 text-sm sm:h-control-md",
    primary ? "lg-btn lg-accent btn-beam" : "ui-btn ui-btn-default"
  );
  const content = (
    <>
      <span>{action.label}</span>
      {primary && <ArrowRight className="size-3.5" aria-hidden="true" />}
    </>
  );
  if (action.href) {
    return (
      <a href={action.href} onClick={action.onClick} className={className}>
        {content}
      </a>
    );
  }
  return (
    <button type="button" onClick={action.onClick} className={className}>
      {content}
    </button>
  );
}

function StageSkeleton() {
  return (
    <div aria-hidden="true" className="grid aspect-[16/9] grid-cols-[22%_1fr] gap-3 bg-canvas p-3">
      <div className="space-y-2 rounded-well border border-line bg-surface p-3">
        {[70, 52, 60, 44, 56].map((w, i) => (
          <div key={i} className="h-2 rounded-pill bg-well" style={{ width: `${w}%` }} />
        ))}
      </div>
      <div className="grid grid-rows-[auto_1fr] gap-3">
        <div className="grid grid-cols-3 gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-14 rounded-well border border-line bg-surface" />
          ))}
        </div>
        <div className="rounded-well border border-line bg-surface" />
      </div>
    </div>
  );
}

/**
 * 视差舞台首屏：居中标题与双按钮，下方浏览器样机随滚动由微倾归平。
 * 只用 useScroll + useTransform 驱动舞台的 transform，滚动时 React 不重渲染；减弱动效时舞台直接放平。
 */
export function HeroShowcaseScroll({
  badge,
  title,
  description,
  primaryAction,
  secondaryAction,
  headingAs: Heading = "h1",
  children,
  stageUrl,
  stageLabel,
  container,
  tilt = 22,
  startScale = 0.9,
  lift = 40,
  className,
  ...props
}: HeroShowcaseScrollProps) {
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: stageRef,
    container,
    offset: ["start end", "center center"],
  });
  const rotateX = useTransform(scrollYProgress, [0, 1], [tilt, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [startScale, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [lift, 0]);

  return (
    <section className={cn("@container relative w-full overflow-hidden", className)} {...props}>
      <div className="mx-auto flex max-w-3xl flex-col items-center px-4 pt-14 text-center @3xl:pt-20">
        {badge && (
          <div className="mb-5 inline-flex items-center gap-2 rounded-pill border border-line bg-surface px-3 py-1 font-mono-num text-[11px] text-fg-secondary">
            <span aria-hidden="true" className="size-1.5 rounded-pill bg-accent" />
            {badge}
          </div>
        )}
        <Heading className="text-balance text-3xl font-semibold leading-tight tracking-tight text-fg @2xl:text-5xl">
          {title}
        </Heading>
        {description && (
          <p className="mt-4 max-w-xl text-pretty text-sm leading-relaxed text-fg-secondary @2xl:text-base">
            {description}
          </p>
        )}
        {(primaryAction || secondaryAction) && (
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {primaryAction && <ActionButton action={primaryAction} primary />}
            {secondaryAction && <ActionButton action={secondaryAction} />}
          </div>
        )}
      </div>

      <div className="relative mx-auto mt-12 max-w-5xl px-4 pb-16 [perspective:1400px] @3xl:mt-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[12%] top-[8%] h-2/3 rounded-pill opacity-60 blur-3xl"
          style={{ background: "radial-gradient(closest-side, var(--accent-soft), transparent)" }}
        />
        <motion.div
          ref={stageRef}
          className="relative origin-top [will-change:transform]"
          style={reduceMotion ? undefined : { rotateX, scale, y }}
        >
          <DeviceMockup variant="browser" url={stageUrl} label={stageLabel}>
            {children ?? <StageSkeleton />}
          </DeviceMockup>
        </motion.div>
      </div>
    </section>
  );
}
