"use client";

import * as React from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";
import { INSTANT_TRANSITION, SPRING_SNAPPY, panelRecipe } from "@/lib/motion";
import { useHoverCapable } from "@/lib/touch";

export type SlipWoodTone = "bamboo" | "pine" | "charred";

export interface SlipEntry {
  id: string;
  numeral: string;
  title: string;
  era: string;
  year: string;
  body: string;
}

export interface BambooSlipsLedgerProps {
  woodTone?: SlipWoodTone;
  entries?: SlipEntry[];
  compact?: boolean;
  className?: string;
}

const DEFAULT_ENTRIES: SlipEntry[] = [
  {
    id: "jianyuan",
    numeral: "壹",
    title: "建元",
    era: "汉武帝 · 建元元年",
    year: "140 BC",
    body: "以细绳双道编联削木成册，单简窄而利携，抽简即可展阅完整释文。",
  },
  {
    id: "yuanshou",
    numeral: "贰",
    title: "元狩",
    era: "汉武帝 · 元狩四年",
    year: "119 BC",
    body: "河西边塞邮驿簿籍多用红柳与松木，字迹端严，朱墨句读清晰可辨。",
  },
  {
    id: "taichu",
    numeral: "叁",
    title: "太初",
    era: "汉武帝 · 太初元年",
    year: "104 BC",
    body: "制定太初历，统一岁首与节气推步，简牍纪日格式自此定型。",
  },
  {
    id: "yongping",
    numeral: "肆",
    title: "永平",
    era: "汉明帝 · 永平十年",
    year: "67 AD",
    body: "简册与缣帛并行，官府公文仍保留首题、纪年与签署落款秩序。",
  },
];

const WOOD_STYLES: Record<
  SlipWoodTone,
  { slipBg: string; activeBg: string; fg: string; border: string; cord: string }
> = {
  bamboo: {
    slipBg:
      "repeating-linear-gradient(90deg, rgba(112, 88, 44, 0.05) 0px, rgba(112, 88, 44, 0.05) 1px, transparent 1px, transparent 4px), linear-gradient(180deg, var(--oriental-bamboo-bamboo-slip-bg-1, #E5D9BF) 0%, var(--oriental-bamboo-bamboo-slip-bg-2, #D7C8A6) 100%)",
    activeBg:
      "repeating-linear-gradient(90deg, rgba(112, 88, 44, 0.05) 0px, rgba(112, 88, 44, 0.05) 1px, transparent 1px, transparent 4px), linear-gradient(180deg, var(--oriental-bamboo-bamboo-active-bg-1, #F0E6CF) 0%, var(--oriental-bamboo-bamboo-active-bg-2, #DFD1B0) 100%)",
    fg: "var(--oriental-bamboo-bamboo-fg, #2A2116)",
    border: "rgba(104, 80, 44, 0.30)",
    cord: "rgba(184, 51, 34, 0.52)",
  },
  pine: {
    slipBg:
      "repeating-linear-gradient(90deg, rgba(96, 62, 34, 0.06) 0px, rgba(96, 62, 34, 0.06) 1px, transparent 1px, transparent 5px), linear-gradient(180deg, var(--oriental-bamboo-pine-slip-bg-1, #D9BEA0) 0%, var(--oriental-bamboo-pine-slip-bg-2, #C6A582) 100%)",
    activeBg:
      "repeating-linear-gradient(90deg, rgba(96, 62, 34, 0.06) 0px, rgba(96, 62, 34, 0.06) 1px, transparent 1px, transparent 5px), linear-gradient(180deg, var(--oriental-bamboo-pine-active-bg-1, #E6CEB2) 0%, var(--oriental-bamboo-pine-active-bg-2, #D3B492) 100%)",
    fg: "var(--oriental-bamboo-pine-fg, #2A1C11)",
    border: "rgba(106, 66, 36, 0.34)",
    cord: "rgba(92, 54, 28, 0.56)",
  },
  charred: {
    slipBg:
      "repeating-linear-gradient(90deg, rgba(255, 240, 214, 0.03) 0px, rgba(255, 240, 214, 0.03) 1px, transparent 1px, transparent 4px), linear-gradient(180deg, var(--oriental-bamboo-charred-slip-bg-1, #25211D) 0%, var(--oriental-bamboo-charred-slip-bg-2, #171512) 100%)",
    activeBg:
      "repeating-linear-gradient(90deg, rgba(255, 240, 214, 0.04) 0px, rgba(255, 240, 214, 0.04) 1px, transparent 1px, transparent 4px), linear-gradient(180deg, var(--oriental-bamboo-charred-active-bg-1, #322C26) 0%, var(--oriental-bamboo-charred-active-bg-2, #201C18) 100%)",
    fg: "var(--oriental-bamboo-charred-fg, #EFE9DC)",
    border: "rgba(214, 183, 120, 0.28)",
    cord: "rgba(214, 183, 120, 0.56)",
  },
};

export function BambooSlipsLedger({
  woodTone = "bamboo",
  entries = DEFAULT_ENTRIES,
  compact = false,
  className,
}: BambooSlipsLedgerProps) {
  const reduce = !!useReducedMotion();
  const canHover = useHoverCapable();
  const panel = panelRecipe(reduce);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const wood = WOOD_STYLES[woodTone];
  const current = entries[activeIndex] ?? entries[0];

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % entries.length);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + entries.length) % entries.length);
    }
  };

  return (
    <div
      onKeyDown={handleKeyDown}
      className={cn(
        "w-full flex items-center gap-3",
        compact ? "max-w-[274px]" : "max-w-[460px]",
        className
      )}
    >
      {/* Bound Bamboo Slips */}
      <div
        role="tablist"
        aria-label="汉简编联"
        className={cn(
          "relative flex items-end gap-1.5 px-1.5 flex-shrink-0",
          compact ? "h-[156px] pt-3" : "h-[196px] pt-4"
        )}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 right-0 top-[34%] h-[1.5px]"
          style={{ background: wood.cord }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 right-0 bottom-[22%] h-[1.5px]"
          style={{ background: wood.cord }}
        />

        {entries.map((item, idx) => {
          const active = idx === activeIndex;
          return (
            <motion.button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveIndex(idx)}
              animate={{
                y: active ? -12 : 0,
                scale: active ? 1.03 : 1,
              }}
              whileHover={canHover && !reduce ? { y: active ? -12 : -4 } : undefined}
              whileTap={reduce ? undefined : { scale: 0.97 }}
              transition={reduce ? INSTANT_TRANSITION : SPRING_SNAPPY}
              className={cn(
                "relative z-10 rounded-[4px] flex flex-col items-center justify-between py-2.5 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent",
                compact ? "w-7 h-[126px]" : "w-9 h-[158px]"
              )}
              style={{
                background: active ? wood.activeBg : wood.slipBg,
                color: wood.fg,
                border: `1px solid ${wood.border}`,
                boxShadow: active
                  ? "0 12px 22px -10px rgba(32, 24, 14, 0.45), inset 0 1px 0 rgba(255,255,255,0.45)"
                  : "0 2px 5px rgba(32, 24, 14, 0.16)",
              }}
            >
              <span className="font-mono-num text-[9px] opacity-60">{item.numeral}</span>
              <span
                className="font-serif text-xs tracking-[0.22em] font-medium"
                style={{ writingMode: "vertical-rl", textOrientation: "upright" }}
              >
                {item.title}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Scholarly Transcription Panel */}
      <div
        className={cn(
          "flex-1 rounded-[14px] border border-line bg-surface flex flex-col justify-between overflow-hidden",
          compact ? "h-[146px] p-3" : "h-[184px] p-4"
        )}
        style={{ boxShadow: "var(--panel-shadow)" }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={current.id}
            {...panel}
            className="flex h-full flex-col justify-between"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-serif text-xs font-semibold text-fg truncate">
                  {current.era}
                </span>
                <span className="font-mono-num text-[10px] text-accent flex-shrink-0">
                  {current.year}
                </span>
              </div>
              <p
                className={cn(
                  "leading-relaxed text-fg-secondary",
                  compact ? "text-[11px] line-clamp-4" : "text-xs"
                )}
              >
                {current.body}
              </p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-line font-mono-num text-[10px] text-fg-muted">
              <span>简次 {current.numeral}</span>
              <span>韦编抽简</span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
