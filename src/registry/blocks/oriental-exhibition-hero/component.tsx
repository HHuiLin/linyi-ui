"use client";

import * as React from "react";
import { cn } from "@/lib/cn";
import { ScrollRoller } from "@/registry/oriental/scroll-roller/component";
import { SongMistHero, type SongHeroMood } from "@/registry/oriental/song-mist-hero/component";
import { VerticalColophon } from "@/registry/oriental/vertical-colophon/component";

export interface ExhibitionAction {
  label: string;
  onClick?: () => void;
}

export interface ExhibitionColophon {
  title?: string;
  body: string;
  signature?: string;
  /** 印章上的字，一到两字 */
  seal?: string;
}

export interface OrientalExhibitionHeroProps extends Omit<React.ComponentPropsWithRef<"section">, "title" | "children"> {
  /** 卷轴上的标题 */
  title?: string;
  subtitle?: string;
  /** 云岚画心上的短句 */
  headline?: string;
  caption?: string;
  mood?: SongHeroMood;
  onMoodChange?: (mood: SongHeroMood) => void;
  mistDensity?: number;
  primaryAction?: ExhibitionAction;
  secondaryAction?: ExhibitionAction;
  colophon?: ExhibitionColophon;
  /** 受控：卷轴是否展开 */
  scrollOpen?: boolean;
  defaultScrollOpen?: boolean;
  onScrollOpenChange?: (open: boolean) => void;
}

/**
 * 山水卷轴整屏开场：卷轴标题、云岚景深、竖排题跋和两个操作。
 */
export function OrientalExhibitionHero({
  title = "云岚",
  subtitle,
  headline,
  caption,
  mood,
  onMoodChange,
  mistDensity,
  primaryAction,
  secondaryAction,
  colophon,
  scrollOpen,
  defaultScrollOpen = false,
  onScrollOpenChange,
  className,
  ...props
}: OrientalExhibitionHeroProps) {
  return (
    <section className={cn("@container grid min-w-0 items-start gap-4 @[960px]:grid-cols-[minmax(0,1fr)_18rem]", className)} {...props}>
      <div className="min-w-0 space-y-4">
        <div className="overflow-x-clip">
          <ScrollRoller
            label={title}
            height="9.5rem"
            open={scrollOpen}
            defaultOpen={defaultScrollOpen}
            onOpenChange={onScrollOpenChange}
          >
            <div className="flex h-full flex-col justify-center px-6">
              <p className="font-serif text-2xl tracking-tight text-fg">{title}</p>
              {subtitle && <p className="mt-1 text-xs leading-relaxed text-fg-secondary">{subtitle}</p>}
            </div>
          </ScrollRoller>
        </div>
        <SongMistHero
          className="max-w-none"
          mood={mood}
          onMoodChange={onMoodChange}
          mistDensity={mistDensity}
          headline={headline}
          caption={caption}
          primaryLabel={primaryAction?.label}
          secondaryLabel={secondaryAction?.label}
          onPrimaryAction={primaryAction?.onClick}
          onSecondaryAction={secondaryAction?.onClick}
        />
      </div>
      {colophon && (
        <VerticalColophon
          title={colophon.title}
          signature={colophon.signature}
          height="16rem"
          seal={
            colophon.seal ? (
              <span
                className="inline-flex size-8 items-center justify-center font-serif text-xs text-white"
                style={{ background: "var(--oriental-exhibition-seal, #C23B26)" }}
              >
                {colophon.seal}
              </span>
            ) : undefined
          }
        >
          {colophon.body}
        </VerticalColophon>
      )}
    </section>
  );
}
