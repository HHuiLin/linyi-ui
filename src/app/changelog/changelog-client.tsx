"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { SECTION_META, type CatalogItem, type CatalogSection } from "@/data/catalog";
import {
  CHANGE_KIND_LABEL,
  formatChangelogDate,
  type ChangeKind,
  type ChangelogDay,
} from "@/data/changelog";
import { SpringTabs } from "@/components/ui/spring-tabs";

type Filter = "all" | ChangeKind;

const FILTER_OPTIONS = [
  { id: "all" as Filter, label: "全部" },
  { id: "added" as Filter, label: CHANGE_KIND_LABEL.added },
  { id: "improved" as Filter, label: CHANGE_KIND_LABEL.improved },
  { id: "fixed" as Filter, label: CHANGE_KIND_LABEL.fixed },
] as const;

/** 一天上线的组件超过这么多，就按分区汇总，不逐个列 */
const LIST_LIMIT = 16;

const KIND_STYLE: Record<ChangeKind, { background: string; color: string; border: string }> = {
  added: {
    background: "var(--accent-soft)",
    color: "var(--accent)",
    border: "1px solid var(--accent-border)",
  },
  improved: {
    background: "var(--bg-well)",
    color: "var(--fg-secondary)",
    border: "1px solid var(--line-subtle)",
  },
  fixed: {
    background: "var(--status-success-soft)",
    color: "var(--status-success)",
    border: "1px solid var(--status-success-border)",
  },
};

function KindTag({ kind }: { kind: ChangeKind }) {
  return (
    <span
      className="mt-[3px] inline-flex h-5 flex-shrink-0 items-center rounded-[5px] px-1.5 text-[11px] font-medium"
      style={KIND_STYLE[kind]}
    >
      {CHANGE_KIND_LABEL[kind]}
    </span>
  );
}

function ComponentList({ items }: { items: CatalogItem[] }) {
  if (items.length <= LIST_LIMIT) {
    return (
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {items.map((item) => (
          <li key={`${item.section}/${item.slug}`}>
            <Link
              href={`/components/${item.section}/${item.slug}`}
              className="inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-xs transition-colors hover:bg-[var(--surface-hover)]"
              style={{ border: "1px solid var(--line-subtle)", color: "var(--fg-primary)" }}
            >
              <span>{item.name}</span>
              <span className="font-mono-num text-[10px]" style={{ color: "var(--fg-muted)" }}>
                {item.code}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    );
  }

  const bySection = new Map<CatalogSection, number>();
  for (const item of items) bySection.set(item.section, (bySection.get(item.section) ?? 0) + 1);
  return (
    <ul className="mt-2 flex flex-wrap gap-1.5">
      {[...bySection].map(([section, count]) => (
        <li key={section}>
          <Link
            href={SECTION_META[section].href}
            className="inline-flex h-7 items-center rounded-full px-2.5 text-xs transition-colors hover:bg-[var(--surface-hover)]"
            style={{ border: "1px solid var(--line-subtle)", color: "var(--fg-primary)" }}
          >
            {SECTION_META[section].label} {count} 个
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function ChangelogClient({ days }: { days: ChangelogDay[] }) {
  const [filter, setFilter] = useState<Filter>("all");

  const visible = useMemo(
    () =>
      days
        .map((day) => ({
          ...day,
          components: filter === "all" || filter === "added" ? day.components : [],
          notes: filter === "all" ? day.notes : day.notes.filter((n) => n.kind === filter),
        }))
        .filter((day) => day.components.length > 0 || day.notes.length > 0),
    [days, filter]
  );

  return (
    <div className="mt-8">
      <SpringTabs
        layoutId="changelog-filter"
        ariaLabel="按类型筛选"
        size="sm"
        options={FILTER_OPTIONS}
        value={filter}
        onChange={setFilter}
      />

      <ol className="mt-8">
        {visible.map((day) => (
          <li
            key={day.date}
            id={day.date}
            className="grid scroll-mt-24 grid-cols-1 gap-3 py-7 sm:grid-cols-[148px_1fr] sm:gap-6"
            style={{ borderTop: "1px solid var(--line-subtle)" }}
          >
            <h2 className="pt-0.5 text-sm font-medium">
              <time dateTime={day.date}>{formatChangelogDate(day.date)}</time>
            </h2>
            <ul className="space-y-3.5 text-sm leading-6" style={{ color: "var(--fg-secondary)" }}>
              {day.components.length > 0 && (
                <li className="flex gap-2.5">
                  <KindTag kind="added" />
                  <div className="min-w-0">
                    <span>{day.components.length} 个组件</span>
                    <ComponentList items={day.components} />
                  </div>
                </li>
              )}
              {day.notes.map((note, idx) => (
                <li key={idx} className="flex gap-2.5">
                  <KindTag kind={note.kind} />
                  <span>
                    {note.href ? (
                      <Link
                        href={note.href}
                        className="underline decoration-[var(--line-strong)] underline-offset-4 transition-colors hover:text-[var(--fg-primary)]"
                      >
                        {note.text}
                      </Link>
                    ) : (
                      note.text
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}
