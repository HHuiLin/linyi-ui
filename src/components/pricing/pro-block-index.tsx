"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { visibleProGroups, type ProGroupId } from "@/data/pro-index";
import { getProStats } from "@/data/pro-sales";
import { CountUp } from "@/components/ui/count-up";

export interface ProBlockIndexProps {
  /** 点了某个用途分组 */
  onSelectGroup: (id: ProGroupId) => void;
  /** 点了总数卡里的「区块」，页面把卡片墙切回全部 */
  onShowAll?: () => void;
}

const ROW_CLASS =
  "group flex w-full min-h-12 items-center gap-3 border-b border-line px-1 text-left text-sm transition-colors duration-150 hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none";

function RowBody({ index, label, count, unit }: { index: number; label: string; count: number; unit: string }) {
  return (
    <>
      <span className="font-mono-num w-6 text-xs text-fg-secondary">{String(index).padStart(2, "0")}</span>
      <span className="flex-1 font-medium">{label}</span>
      <span className="font-mono-num text-xs text-fg-secondary">
        {count} {unit}
      </span>
      <ArrowRight aria-hidden="true" className="size-3.5 text-fg-secondary" />
    </>
  );
}

/** Pro 区块索引：左边总数，右边按用途编号列出，点分组交给页面去切卡片墙 */
export function ProBlockIndex({ onSelectGroup, onShowAll }: ProBlockIndexProps) {
  const stats = getProStats();
  const total = stats.blocks + stats.pages + stats.templates;
  const groups = visibleProGroups();

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
      <div className="lacquer-panel flex flex-col gap-4 rounded-panel p-5 sm:p-6">
        <span className="text-xs text-fg-secondary">Pro 一共</span>
        <CountUp value={total} className="font-mono-num text-5xl font-semibold tracking-tight" />
        <ul className="mt-auto space-y-2 text-sm">
          {[
            { label: "区块", value: stats.blocks, href: "#pro-all-wall", onClick: onShowAll },
            { label: "完整单页", value: stats.pages, href: "/blocks#pages" },
            { label: "整站模板", value: stats.templates, href: "#pro-templates" },
          ].map((row) => (
            <li key={row.label} className="border-t border-line pt-2">
              <Link
                href={row.href}
                onClick={row.onClick}
                className="group flex items-center justify-between rounded-sm transition-colors duration-150 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent motion-reduce:transition-none"
              >
                <span className="text-fg-secondary group-hover:text-fg">{row.label}</span>
                <span className="font-mono-num">{row.value}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <ol className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
        {groups.map((group, idx) => (
          <li key={group.id}>
            <button type="button" className={ROW_CLASS} onClick={() => onSelectGroup(group.id)}>
              <RowBody index={idx + 1} label={group.label} count={group.slugs.length} unit="个" />
            </button>
          </li>
        ))}
        <li>
          <Link href="/blocks#pages" className={ROW_CLASS}>
            <RowBody index={groups.length + 1} label="完整单页" count={stats.pages} unit="套" />
          </Link>
        </li>
        <li>
          <Link href="#pro-templates" className={ROW_CLASS}>
            <RowBody index={groups.length + 2} label="整站模板" count={stats.templates} unit="套" />
          </Link>
        </li>
      </ol>
    </div>
  );
}
