"use client";

import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

export interface MentionItem {
  id: string;
  label: string;
  description?: string;
  icon?: React.ReactNode;
}

export interface MentionTrigger {
  /** 触发字符，如 `@` 或 `/` */
  char: string;
  items: MentionItem[];
  /** 候选列表的读屏名称 */
  label?: string;
}

export interface MentionEntity {
  id: string;
  label: string;
  trigger: string;
  start: number;
  end: number;
}

interface ActiveQuery {
  trigger: MentionTrigger;
  start: number;
  query: string;
}

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** 在文本中找出已插入的提及，按出现位置排序 */
export function extractMentions(text: string, known: Map<string, { item: MentionItem; trigger: string }>) {
  const out: MentionEntity[] = [];
  known.forEach(({ item, trigger }, token) => {
    const re = new RegExp(`(^|\\s)(${escapeRegExp(token)})(?=\\s|$)`, "g");
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
      const start = m.index + m[1].length;
      out.push({ id: item.id, label: item.label, trigger, start, end: start + token.length });
    }
  });
  return out.sort((a, b) => a.start - b.start);
}

function findQuery(text: string, caret: number, triggers: MentionTrigger[]): ActiveQuery | null {
  const before = text.slice(0, caret);
  let best: ActiveQuery | null = null;
  for (const trigger of triggers) {
    const idx = before.lastIndexOf(trigger.char);
    if (idx < 0) continue;
    if (idx > 0 && !/\s/.test(before[idx - 1])) continue;
    const query = before.slice(idx + trigger.char.length);
    if (/\s/.test(query) || query.length > 24) continue;
    if (!best || idx > best.start) best = { trigger, start: idx, query };
  }
  return best;
}

export const mentionInputVariants = cva(
  "block w-full resize-none rounded-control border text-fg outline-none transition-colors placeholder:text-fg-muted focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/35 disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        surface: "border-line bg-surface hover:border-line-strong",
        well: "border-line-well bg-well hover:border-line-strong",
      },
      size: {
        sm: "px-2.5 py-1.5 text-xs leading-relaxed",
        md: "px-3 py-2 text-[13px] leading-relaxed",
      },
    },
    defaultVariants: { variant: "surface", size: "md" },
  }
);

export interface MentionInputProps
  extends Omit<React.ComponentPropsWithRef<"textarea">, "value" | "defaultValue" | "onSubmit" | "size">,
    VariantProps<typeof mentionInputVariants> {
  triggers: MentionTrigger[];
  /** 受控纯文本 */
  value?: string;
  defaultValue?: string;
  /** 文本变化时回调纯文本与提及实体 */
  onValueChange?: (text: string, mentions: MentionEntity[]) => void;
  /** 传入后，回车（列表关闭且不在输入法组字中）提交，Shift+回车换行 */
  onSubmit?: (text: string, mentions: MentionEntity[]) => void;
  /** 自定义过滤，默认按名称包含匹配 */
  filter?: (item: MentionItem, query: string) => boolean;
  maxSuggestions?: number;
  emptyText?: string;
  renderItem?: (item: MentionItem, state: { active: boolean }) => React.ReactNode;
}

const defaultFilter = (item: MentionItem, query: string) =>
  item.label.toLowerCase().includes(query.toLowerCase()) || item.id.toLowerCase().includes(query.toLowerCase());

export function MentionInput({
  triggers,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSubmit,
  filter = defaultFilter,
  maxSuggestions = 8,
  emptyText = "没有匹配项",
  renderItem,
  variant,
  size,
  className,
  rows = 3,
  onKeyDown,
  onChange,
  onBlur,
  ref,
  ...props
}: MentionInputProps) {
  const [inner, setInner] = React.useState(defaultValue);
  const text = valueProp ?? inner;
  const knownRef = React.useRef(new Map<string, { item: MentionItem; trigger: string }>());
  const areaRef = React.useRef<HTMLTextAreaElement | null>(null);
  const pendingCaret = React.useRef<number | null>(null);
  const [active, setActive] = React.useState<ActiveQuery | null>(null);
  const [index, setIndex] = React.useState(0);
  const listId = React.useId();

  const results = React.useMemo(
    () => (active ? active.trigger.items.filter((i) => filter(i, active.query)).slice(0, maxSuggestions) : []),
    [active, filter, maxSuggestions]
  );
  const open = active !== null;

  useIsoLayoutEffect(() => {
    if (pendingCaret.current !== null && areaRef.current) {
      areaRef.current.setSelectionRange(pendingCaret.current, pendingCaret.current);
      pendingCaret.current = null;
    }
  });

  const update = (next: string) => {
    if (valueProp === undefined) setInner(next);
    onValueChange?.(next, extractMentions(next, knownRef.current));
  };

  const syncQuery = (el: HTMLTextAreaElement) => {
    const q = findQuery(el.value, el.selectionStart ?? el.value.length, triggers);
    if (!q) {
      if (active) setActive(null);
      return;
    }
    if (active && active.start === q.start && active.query === q.query && active.trigger === q.trigger) return;
    setIndex(0);
    setActive(q);
  };

  const choose = (item: MentionItem) => {
    const el = areaRef.current;
    if (!active || !el) return;
    const caret = el.selectionStart ?? text.length;
    const token = `${active.trigger.char}${item.label}`;
    knownRef.current.set(token, { item, trigger: active.trigger.char });
    const next = `${text.slice(0, active.start)}${token} ${text.slice(caret)}`;
    pendingCaret.current = active.start + token.length + 1;
    setActive(null);
    update(next);
  };

  const activeId = open && results[index] ? `${listId}-${results[index].id}` : undefined;

  return (
    <BasePopover.Root open={open} onOpenChange={(next) => !next && setActive(null)} modal={false}>
      <textarea
        ref={(el) => {
          areaRef.current = el;
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }}
        rows={rows}
        value={text}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={activeId}
        className={cn(mentionInputVariants({ variant, size }), className)}
        onChange={(event) => {
          onChange?.(event);
          update(event.target.value);
          syncQuery(event.target);
        }}
        onSelect={(event) => syncQuery(event.currentTarget)}
        onBlur={(event) => {
          onBlur?.(event);
          setActive(null);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented) return;
          // 输入法组字中的回车用于确认候选字，不提交、不选中
          if (event.nativeEvent.isComposing || event.keyCode === 229) return;
          if (open) {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              if (results.length) {
                const d = event.key === "ArrowDown" ? 1 : -1;
                setIndex((i) => (i + d + results.length) % results.length);
              }
              return;
            }
            if ((event.key === "Enter" || event.key === "Tab") && results[index]) {
              event.preventDefault();
              choose(results[index]);
              return;
            }
            if (event.key === "Escape") {
              event.preventDefault();
              setActive(null);
              return;
            }
          }
          if (onSubmit && event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            onSubmit(text, extractMentions(text, knownRef.current));
          }
        }}
        {...props}
      />
      <BasePopover.Portal>
        <BasePopover.Positioner
          anchor={areaRef}
          side="bottom"
          align="start"
          sideOffset={6}
          className="z-[var(--z-popover)]"
        >
          <BasePopover.Popup
            initialFocus={false}
            finalFocus={false}
            className={cn(
              "w-64 max-w-[calc(100vw-2rem)] rounded-[12px] border border-line-strong bg-surface/96 p-1 text-fg shadow-popover outline-none backdrop-blur-md",
              "origin-[var(--transform-origin)] transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
              "data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0"
            )}
          >
            <ul id={listId} role="listbox" aria-label={active?.trigger.label ?? "候选"} className="max-h-60 list-none overflow-y-auto p-0">
              {results.length === 0 ? (
                <li className="px-2.5 py-2 text-xs text-fg-muted">{emptyText}</li>
              ) : (
                results.map((item, i) => (
                  <li
                    key={item.id}
                    id={`${listId}-${item.id}`}
                    role="option"
                    aria-selected={i === index}
                    className={cn(
                      "flex cursor-pointer items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-xs",
                      i === index ? "bg-well text-fg" : "text-fg-secondary"
                    )}
                    onPointerDown={(event) => event.preventDefault()}
                    onPointerMove={() => i !== index && setIndex(i)}
                    onClick={() => choose(item)}
                  >
                    {renderItem ? (
                      renderItem(item, { active: i === index })
                    ) : (
                      <>
                        {item.icon && <span aria-hidden="true" className="shrink-0 text-fg-muted">{item.icon}</span>}
                        <span className="min-w-0 flex-1 truncate">
                          <span className="font-medium">
                            {active?.trigger.char}
                            {item.label}
                          </span>
                          {item.description && <span className="ml-1.5 text-fg-muted">{item.description}</span>}
                        </span>
                      </>
                    )}
                  </li>
                ))
              )}
            </ul>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
