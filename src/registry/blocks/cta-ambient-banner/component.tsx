"use client";

import * as React from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { SpotlightCard } from "@/registry/motion/spotlight-card/component";
import { BorderBeam } from "@/registry/motion/border-beam/component";

export interface CtaAction {
  label: string;
  href?: string;
  onClick?: () => void;
}

export type CtaSurface = "paper" | "obsidian";
export type CtaEffect = "spotlight" | "beam" | "both" | "none";

export interface CtaAmbientBannerProps extends Omit<React.ComponentPropsWithRef<"section">, "title"> {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** 标题标签层级，默认 h2 */
  headingAs?: "h2" | "h3";
  primaryAction?: CtaAction;
  secondaryAction?: CtaAction;
  /** 按钮下方的补充说明 */
  note?: React.ReactNode;
  /** 表面：浅色宣纸或深色曜石，默认 paper */
  surface?: CtaSurface;
  /** 边界光效：指针追光、流光轨、两者或关闭，默认 both */
  effect?: CtaEffect;
  /** 流光绕一圈的秒数，默认 8 */
  beamDuration?: number;
}

function ActionButton({ action, primary, surface }: { action: CtaAction; primary?: boolean; surface: CtaSurface }) {
  const className = cn(
    "h-10 px-5 text-sm sm:h-control-md",
    primary
      ? "lg-btn lg-accent btn-beam"
      : surface === "paper"
        ? "ui-btn ui-btn-default"
        : "inline-flex items-center justify-center gap-1.5 rounded-pill border border-[color-mix(in_oklab,currentColor_26%,transparent)] font-medium outline-none transition-[background-color,border-color] duration-150 focus-visible:ring-2 focus-visible:ring-accent active:scale-[0.975] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[color-mix(in_oklab,currentColor_10%,transparent)]"
  );
  const content = (
    <>
      <span>{action.label}</span>
      {primary && <ArrowRight className="size-3.5" aria-hidden="true" />}
    </>
  );
  return action.href ? (
    <a href={action.href} onClick={action.onClick} className={className}>
      {content}
    </a>
  ) : (
    <button type="button" onClick={action.onClick} className={className}>
      {content}
    </button>
  );
}

/**
 * 文末转化横幅：浅色宣纸与深色曜石两种表面，1px 边界追光与流光轨可单独开关。
 * 追光只写 CSS 变量、流光走 CSS 关键帧，React 不逐帧重渲染；触屏不追光，减弱动效时流光隐藏。
 */
export function CtaAmbientBanner({
  eyebrow,
  title,
  description,
  headingAs: Heading = "h2",
  primaryAction,
  secondaryAction,
  note,
  surface = "paper",
  effect = "both",
  beamDuration = 8,
  className,
  ...props
}: CtaAmbientBannerProps) {
  const spotlight = effect === "spotlight" || effect === "both";
  const beam = effect === "beam" || effect === "both";

  return (
    <section className={cn("@container w-full", className)} {...props}>
      <div className="mx-auto max-w-6xl px-4 py-14 @3xl:py-20">
        <SpotlightCard
          variant={surface === "paper" ? "surface" : "ink"}
          borderGlow={spotlight}
          surfaceGlow={spotlight}
          size={420}
          className="px-6 py-10 @3xl:px-12 @3xl:py-14"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-[1]"
            style={{
              background:
                "radial-gradient(60% 80% at 100% 0%, color-mix(in oklab, var(--accent) 16%, transparent), transparent 70%), radial-gradient(50% 70% at 0% 100%, color-mix(in oklab, var(--accent) 9%, transparent), transparent 70%)",
            }}
          />
          {beam && <BorderBeam duration={beamDuration} size={120} />}
          <div className="relative flex flex-col items-center gap-8 text-center @3xl:flex-row @3xl:items-end @3xl:justify-between @3xl:text-left">
            <div className="max-w-xl">
              {eyebrow && <p className="mb-3 font-mono-num text-[11px] opacity-60">{eyebrow}</p>}
              <Heading className="text-balance text-2xl font-semibold leading-tight tracking-tight @2xl:text-[2rem]">{title}</Heading>
              {description && <p className="mt-3 text-pretty text-sm leading-relaxed opacity-75">{description}</p>}
            </div>
            {(primaryAction || secondaryAction || note) && (
              <div className="flex shrink-0 flex-col items-center gap-3 @3xl:items-end">
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {primaryAction && <ActionButton action={primaryAction} primary surface={surface} />}
                  {secondaryAction && <ActionButton action={secondaryAction} surface={surface} />}
                </div>
                {note && <p className="text-xs opacity-60">{note}</p>}
              </div>
            )}
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
}
