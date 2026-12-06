"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/cn";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/registry/ui/accordion/component";
import { Input } from "@/registry/ui/input/component";

export interface FaqItem {
  id: string;
  question: string;
  /** 可以是文字，也可以是元素；搜索会读元素里嵌套的文字，组件内部自己渲染出来的文字搜不到 */
  answer: React.ReactNode;
  /** 对应 `categories` 里的 id */
  category: string;
}

export interface FaqCategory {
  id: string;
  label: string;
}

export interface FaqContact {
  label: string;
  href: string;
  /** 链接前的一句话，默认不写 */
  note?: string;
}

export interface FaqSectionProps extends Omit<React.ComponentPropsWithRef<"section">, "title"> {
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  headingAs?: "h2" | "h3";
  /** 问题列表，不传用示例问题 */
  items?: FaqItem[];
  /** 类别筛选；不传时按示例类别，传空数组不显示筛选 */
  categories?: FaqCategory[];
  /** 是否显示搜索框，默认 true */
  searchable?: boolean;
  /** 首次渲染时展开的问题；`null` 全部收起；默认第一条 */
  defaultOpenId?: string | null;
  /** 列表底部和空结果里的联系入口 */
  contact?: FaqContact;
  placeholder?: string;
  emptyText?: string;
}

export const DEFAULT_FAQ_CATEGORIES: FaqCategory[] = [
  { id: "billing", label: "付款与发票" },
  { id: "license", label: "授权" },
  { id: "product", label: "使用" },
];

export const DEFAULT_FAQ_ITEMS: FaqItem[] = [
  { id: "refund", category: "billing", question: "买了之后能退款吗？", answer: "购买后 14 天内没有下载源码的，可以全额退款；已经下载的，按剩余天数折算。" },
  { id: "invoice", category: "billing", question: "怎么开发票？", answer: "在账户的「账单」里填写抬头和税号，付款后 3 个工作日内开出电子发票。" },
  { id: "seats", category: "license", question: "一个授权能几个人用？", answer: "按席位计算。团队版包含 5 个席位，超出后可以按人数加购。" },
  { id: "client", category: "license", question: "能用在给客户做的项目里吗？", answer: "可以。交付给客户的成品里可以包含组件代码，但不能把组件本身单独转售。" },
  { id: "update", category: "product", question: "后续更新要另外付费吗？", answer: "授权有效期内的更新都包含在内，到期后已下载的版本可以继续使用。" },
  { id: "framework", category: "product", question: "支持哪些框架？", answer: "组件基于 React 写成，Next.js、Vite 和 Remix 项目都能直接用。" },
];

const DEFAULT_CONTACT: FaqContact = { label: "写信给我们", href: "#contact" };

/** 取出答案里的文字供搜索：字符串、数字，以及元素里逐层嵌套的子节点 */
function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

/** 分节通则的标题区 */
function SectionHeader({
  eyebrow,
  title,
  description,
  headingAs: Heading = "h2",
}: Pick<FaqSectionProps, "eyebrow" | "title" | "description" | "headingAs">) {
  if (!eyebrow && !title && !description) return null;
  return (
    <header className="mx-auto mb-10 max-w-2xl text-center">
      {eyebrow && <p className="mb-3 font-mono-num text-[11px] text-fg-muted">{eyebrow}</p>}
      {title && <Heading className="text-balance text-2xl font-semibold tracking-tight text-fg @2xl:text-3xl">{title}</Heading>}
      {description && <p className="mt-3 text-pretty text-sm leading-relaxed text-fg-secondary">{description}</p>}
    </header>
  );
}

/**
 * 常见问题分节：类别筛选加搜索，手风琴一次只开一条；
 * 没有匹配时给出联系入口，联系入口也常驻在列表底部。
 */
export function FaqSection({
  eyebrow,
  title = "买之前，先把疑问问清楚。",
  description,
  headingAs,
  items = DEFAULT_FAQ_ITEMS,
  categories = items === DEFAULT_FAQ_ITEMS ? DEFAULT_FAQ_CATEGORIES : [],
  searchable = true,
  defaultOpenId,
  contact = DEFAULT_CONTACT,
  placeholder = "搜索问题",
  emptyText = "没有找到相关问题",
  className,
  ...props
}: FaqSectionProps) {
  const [category, setCategory] = React.useState("all");
  const [query, setQuery] = React.useState("");
  const initialOpen = defaultOpenId === undefined ? items[0]?.id ?? null : defaultOpenId;
  const [open, setOpen] = React.useState<string[]>(initialOpen ? [initialOpen] : []);
  const listId = React.useId();
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const q = query.trim().toLowerCase();
  const visible = items.filter(
    (item) =>
      (category === "all" || item.category === category) &&
      (!q || item.question.toLowerCase().includes(q) || textOf(item.answer).toLowerCase().includes(q))
  );

  const tabs = categories.length > 0 ? [{ id: "all", label: "全部" }, ...categories] : [];
  const countOf = (id: string) => (id === "all" ? items.length : items.filter((i) => i.category === id).length);

  const onTabKeyDown = (event: React.KeyboardEvent, index: number) => {
    const last = tabs.length - 1;
    const next =
      event.key === "ArrowRight" ? (index === last ? 0 : index + 1)
      : event.key === "ArrowLeft" ? (index === 0 ? last : index - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : -1;
    if (next < 0) return;
    event.preventDefault();
    setCategory(tabs[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <section data-slot="faq-section" className={cn("@container w-full", className)} {...props}>
      <div className="mx-auto max-w-6xl px-4 py-14 @3xl:py-20">
        <SectionHeader eyebrow={eyebrow} title={title} description={description} headingAs={headingAs} />

        <div className="mx-auto max-w-3xl">
          {(tabs.length > 0 || searchable) && (
            <div className="mb-6 flex flex-col gap-3 @2xl:flex-row @2xl:items-center">
              {tabs.length > 0 && (
                <div
                  role="tablist"
                  aria-label="问题类别"
                  className="-mx-1 flex min-w-0 flex-1 gap-1 overflow-x-auto px-1 py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  {tabs.map((tab, index) => {
                    const selected = tab.id === category;
                    return (
                      <button
                        key={tab.id}
                        ref={(el) => {
                          tabRefs.current[index] = el;
                        }}
                        type="button"
                        id={`${listId}-tab-${tab.id}`}
                        role="tab"
                        aria-selected={selected}
                        aria-controls={listId}
                        tabIndex={selected ? 0 : -1}
                        onClick={() => setCategory(tab.id)}
                        onKeyDown={(e) => onTabKeyDown(e, index)}
                        className={cn(
                          "ui-focus-ring inline-flex h-8 shrink-0 items-center gap-1.5 rounded-pill border px-3 text-xs transition-colors motion-reduce:transition-none",
                          selected
                            ? "border-fg bg-fg text-canvas"
                            : "border-line bg-surface text-fg-secondary hover:border-line-strong hover:text-fg"
                        )}
                      >
                        {tab.label}
                        <span aria-hidden="true" className={cn("font-mono-num text-[10px]", selected ? "text-canvas/70" : "text-fg-muted")}>
                          {countOf(tab.id)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
              {searchable && (
                <Input
                  type="search"
                  aria-label={placeholder}
                  placeholder={placeholder}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  leading={<Search className="size-3.5 text-fg-muted" aria-hidden="true" />}
                  containerClassName="@2xl:w-60 @2xl:shrink-0"
                />
              )}
            </div>
          )}

          <p className="sr-only" aria-live="polite">
            共 {visible.length} 条
          </p>

          <div
            id={listId}
            role={tabs.length > 0 ? "tabpanel" : undefined}
            aria-labelledby={tabs.length > 0 ? `${listId}-tab-${category}` : undefined}
          >
            {visible.length > 0 ? (
              <Accordion
                value={open}
                onValueChange={(value) => setOpen((value as string[]).slice(-1))}
                className="overflow-hidden rounded-panel border border-line bg-surface"
              >
                {visible.map((item) => (
                  <AccordionItem key={item.id} value={item.id} className="border-b border-line last:border-b-0">
                    <AccordionTrigger className="py-4 text-sm @2xl:px-5">
                      {item.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm" innerClassName="pb-5 @2xl:px-5">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : (
              <div className="rounded-panel border border-dashed border-line p-8 text-center">
                <p className="text-sm text-fg-secondary">{emptyText}</p>
                <a href={contact.href} className="ui-focus-ring mt-3 inline-flex rounded-control text-sm font-medium text-accent hover:underline">
                  {contact.label}
                </a>
              </div>
            )}
          </div>

          {visible.length > 0 && (
            <p className="mt-6 text-center text-sm text-fg-secondary">
              {contact.note && <span className="mr-1">{contact.note}</span>}
              <a href={contact.href} className="ui-focus-ring rounded-control font-medium text-fg hover:underline">
                {contact.label}
              </a>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
