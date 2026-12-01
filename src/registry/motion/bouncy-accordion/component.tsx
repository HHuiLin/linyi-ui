"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { motion, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/cn";
import { EASE_OUT, SPRING_BOUNCY, SPRING_SMOOTH, SPRING_SNAPPY } from "@/lib/motion";

export interface BouncyAccordionItem {
  /** 唯一标识，也是展开值 */
  id: string;
  /** 行上的标题 */
  title: React.ReactNode;
  /** 展开后出现的说明。不写就没有面板 */
  description?: React.ReactNode;
  /** 标题前的图标 */
  icon?: React.ReactNode;
  /** 变淡并不可点 */
  disabled?: boolean;
}

export interface BouncyAccordionClassNames {
  root?: string;
  item?: string;
  trigger?: string;
  icon?: string;
  title?: string;
  chevron?: string;
  content?: string;
  description?: string;
}

export interface BouncyAccordionProps {
  /** 每一行 */
  items: BouncyAccordionItem[];
  /** 当前展开行的 id，null 表示全部收起。传入后由外部控制 */
  value?: string | null;
  /** 未受控时一开始展开的行 */
  defaultValue?: string | null;
  /** 展开的行变化时调用，全部收起时为 null */
  onValueChange?: (value: string | null) => void;
  /** 再点当前行可以收起。默认可以 */
  collapsible?: boolean;
  className?: string;
  /** 分部位覆盖类名 */
  classNames?: BouncyAccordionClassNames;
}

export function BouncyAccordion({
  items,
  value,
  defaultValue = null,
  onValueChange,
  collapsible = true,
  className,
  classNames,
}: BouncyAccordionProps) {
  const reduce = useReducedMotionConfig() ?? false;
  const baseId = React.useId();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const controlled = value !== undefined;
  const [internal, setInternal] = React.useState<string | null>(defaultValue);
  const activeValue = controlled ? value : internal;
  const activeIndex = items.findIndex((item) => item.id === activeValue);
  const [previousValue, setPreviousValue] = React.useState(activeValue);
  const [closedValue, setClosedValue] = React.useState<string | null>(null);
  if (previousValue !== activeValue) {
    setPreviousValue(activeValue);
    setClosedValue(previousValue);
  }
  const closedIndex = items.findIndex((item) => item.id === closedValue);

  const setValue = React.useCallback(
    (next: string | null) => {
      if (!controlled) setInternal(next);
      onValueChange?.(next);
    },
    [controlled, onValueChange]
  );

  const moveFocus = (to: "next" | "prev" | "first" | "last") => {
    const buttons = rootRef.current?.querySelectorAll<HTMLButtonElement>("button[data-accordion-id]");
    const enabled = Array.from(buttons ?? []).filter((button) => !button.disabled);
    if (!enabled.length) return;
    const current = enabled.findIndex((button) => button === document.activeElement);
    const start = current < 0 ? 0 : current;
    const next =
      to === "first"
        ? 0
        : to === "last"
          ? enabled.length - 1
          : (start + (to === "next" ? 1 : -1) + enabled.length) % enabled.length;
    enabled[next]?.focus();
  };

  return (
    <div ref={rootRef} className={cn("flex flex-col", className, classNames?.root)}>
      {items.map((item, index) => {
        const open = activeValue === item.id;
        const previousIsOpen = activeIndex === index - 1;
        const nextIsOpen = activeIndex === index + 1;
        const starts = open || index === 0 || previousIsOpen;
        const ends = open || index === items.length - 1 || nextIsOpen;
        const separated = index > 0 && (open || previousIsOpen);
        const closing = closedIndex >= 0 && index >= closedIndex && !open;
        const motionTransition = reduce ? { duration: 0 } : closing ? SPRING_SMOOTH : SPRING_BOUNCY;
        const triggerId = `${baseId}-${item.id}-trigger`;
        const contentId = `${baseId}-${item.id}-content`;

        return (
          <motion.div
            key={item.id}
            initial={false}
            animate={{ marginTop: index === 0 ? 0 : separated ? 10 : -1 }}
            transition={motionTransition}
          >
            <motion.div
              data-state={open ? "open" : "closed"}
              initial={false}
              animate={{
                borderTopLeftRadius: starts ? 16 : 0,
                borderTopRightRadius: starts ? 16 : 0,
                borderBottomLeftRadius: ends ? 16 : 0,
                borderBottomRightRadius: ends ? 16 : 0,
              }}
              transition={reduce ? { duration: 0 } : SPRING_SNAPPY}
              className={cn(
                "overflow-hidden border border-line bg-surface",
                item.disabled && "opacity-45",
                classNames?.item
              )}
            >
              <button
                id={triggerId}
                type="button"
                data-accordion-id={item.id}
                disabled={item.disabled}
                aria-expanded={open}
                aria-controls={item.description ? contentId : undefined}
                onClick={() => {
                  if (item.disabled) return;
                  if (activeValue === item.id) {
                    if (collapsible) setValue(null);
                    return;
                  }
                  setValue(item.id);
                }}
                onKeyDown={(event) => {
                  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
                  event.preventDefault();
                  if (event.key === "ArrowDown") moveFocus("next");
                  else if (event.key === "ArrowUp") moveFocus("prev");
                  else if (event.key === "Home") moveFocus("first");
                  else moveFocus("last");
                }}
                className={cn(
                  "flex min-h-11 w-full items-center gap-3 px-4 text-left text-sm text-fg outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent disabled:cursor-not-allowed",
                  classNames?.trigger
                )}
              >
                {item.icon ? (
                  <span className={cn("grid size-7 shrink-0 place-items-center text-fg-muted", classNames?.icon)} aria-hidden="true">
                    {item.icon}
                  </span>
                ) : null}
                <span className={cn("min-w-0 flex-1 truncate font-medium", classNames?.title)}>{item.title}</span>
                <motion.span
                  aria-hidden="true"
                  initial={false}
                  animate={{ rotate: open ? 180 : 0 }}
                  transition={reduce ? { duration: 0 } : SPRING_SNAPPY}
                  className={cn("grid size-6 shrink-0 place-items-center text-fg-muted", classNames?.chevron)}
                >
                  <ChevronDown className="size-4" />
                </motion.span>
              </button>
              {item.description ? (
                <motion.section
                  id={contentId}
                  role="region"
                  aria-labelledby={triggerId}
                  aria-hidden={!open}
                  inert={!open}
                  initial={false}
                  animate={{ height: open ? "auto" : 0 }}
                  transition={motionTransition}
                  className={cn("overflow-hidden", classNames?.content)}
                >
                  <motion.div
                    initial={false}
                    animate={{ opacity: open ? 1 : 0 }}
                    transition={
                      reduce ? { duration: 0 } : { ...EASE_OUT, delay: open ? 0.12 : 0 }
                    }
                    className={cn("px-4 pb-4 text-xs leading-relaxed text-fg-secondary", classNames?.description)}
                  >
                    {item.description}
                  </motion.div>
                </motion.section>
              ) : null}
            </motion.div>
          </motion.div>
        );
      })}
    </div>
  );
}
