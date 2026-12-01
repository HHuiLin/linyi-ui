"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";

export interface PromptSuggestion {
  id: string;
  title: string;
  /** 回填到输入框的完整提示词，默认等于 title */
  prompt?: string;
  description?: string;
  icon?: React.ReactNode;
}

export interface PromptSuggestionGroup {
  label: string;
  items: PromptSuggestion[];
}

export const promptSuggestionVariants = cva(
  "group/suggestion flex w-full cursor-pointer text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent",
  {
    variants: {
      variant: {
        card: "items-start gap-2.5 rounded-well border border-line bg-surface p-3 hover:border-line-strong hover:bg-surface-hover",
        chip: "items-center gap-1.5 rounded-pill border border-line bg-surface px-3 py-1.5 hover:border-line-strong hover:bg-surface-hover",
      },
    },
    defaultVariants: { variant: "card" },
  }
);

export interface PromptSuggestionsProps
  extends Omit<React.ComponentPropsWithRef<"div">, "onSelect">,
    VariantProps<typeof promptSuggestionVariants> {
  /** 平铺数组或分组数组 */
  suggestions: PromptSuggestion[] | PromptSuggestionGroup[];
  onSelect: (prompt: string, item: PromptSuggestion) => void;
  /** 卡片模式下的最多列数，默认 2 */
  columns?: 1 | 2 | 3;
}

const isGrouped = (s: PromptSuggestion[] | PromptSuggestionGroup[]): s is PromptSuggestionGroup[] =>
  s.length > 0 && "items" in s[0];

/**
 * 快捷指令卡片：空对话时给出可点击的起始提示词，点击后把完整提示词交给 onSelect 回填输入框。
 * 列数按组件自身宽度变化（容器查询），窄时自动单列。
 */
export function PromptSuggestions({
  suggestions,
  onSelect,
  variant = "card",
  columns = 2,
  className,
  ...props
}: PromptSuggestionsProps) {
  const groups: PromptSuggestionGroup[] = isGrouped(suggestions) ? suggestions : [{ label: "", items: suggestions }];
  const grid =
    variant === "chip"
      ? "flex flex-wrap gap-2"
      : cn("grid gap-2", columns >= 2 && "@md:grid-cols-2", columns === 3 && "@2xl:grid-cols-3");

  return (
    <div className={cn("@container w-full space-y-3", className)} {...props}>
      {groups.map((group, gi) => (
        <section key={group.label || gi} aria-label={group.label || undefined} className="space-y-1.5">
          {group.label && <h3 className="px-0.5 text-[11px] font-medium text-fg-muted">{group.label}</h3>}
          <ul className={cn("list-none p-0", grid)}>
            {group.items.map((item) => (
              <li key={item.id} className={variant === "chip" ? undefined : "flex"}>
                <button
                  type="button"
                  className={promptSuggestionVariants({ variant })}
                  onClick={() => onSelect(item.prompt ?? item.title, item)}
                >
                  {item.icon && (
                    <span
                      aria-hidden="true"
                      className={cn("shrink-0 text-fg-muted", variant === "card" && "mt-0.5 inline-flex size-6 items-center justify-center rounded-[7px] bg-well")}
                    >
                      {item.icon}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs text-fg">{item.title}</span>
                    {variant === "card" && item.description && (
                      <span className="mt-0.5 block text-[11px] leading-relaxed text-fg-muted">{item.description}</span>
                    )}
                  </span>
                  {variant === "card" && (
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-3.5 shrink-0 text-fg-muted opacity-0 transition-opacity group-hover/suggestion:opacity-100 group-focus-visible/suggestion:opacity-100"
                    />
                  )}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
