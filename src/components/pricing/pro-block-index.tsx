"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PRO_GROUPS, type ProGroupId } from "@/data/pro-index";
import { getProStats } from "@/data/pro-sales";
import { CountUp } from "@/components/ui/count-up";

export interface ProBlockIndexProps {
  /** 点了某个用途分组 */
  onSelectGroup: (id: ProGroupId) => void;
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
export function ProBlockIndex({ onSelectGroup }: ProBlockIndexProps) {
  const stats = getProStats();
  const total = stats.blocks + stats.pages + stats.templates;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
      <div className="lacquer-panel flex flex-col gap-4 rounded-panel p-5 sm:p-6">
        <span className="text-xs text-fg-secondary">Pro 一共</span>
        <CountUp value={total} className="font-mono-num text-5xl font-semibold tracking-tight" />
        <dl className="mt-auto space-y-2 text-sm">
          {[
            { label: "区块", value: stats.blocks },
            { label: "完整单页", value: stats.pages },
            { label: "整站模板", value: stats.templates },
          ].map((row) => (
            <div key={row.label} className="flex items-center justify-between border-t border-line pt-2">
              <dt className="text-fg-secondary">{row.label}</dt>
              <dd className="font-mono-num">{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <ol className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
        {PRO_GROUPS.map((group, idx) => (
          <li key={group.id}>
            <button type="button" className={ROW_CLASS} onClick={() => onSelectGroup(group.id)}>
              <RowBody index={idx + 1} label={group.label} count={group.slugs.length} unit="个" />
            </button>
          </li>
        ))}
        <li>
          <Link href="/blocks#pages" className={ROW_CLASS}>
            <RowBody index={PRO_GROUPS.length + 1} label="完整单页" count={stats.pages} unit="套" />
          </Link>
        </li>
        <li>
          <Link href="#pro-templates" className={ROW_CLASS}>
            <RowBody index={PRO_GROUPS.length + 2} label="整站模板" count={stats.templates} unit="套" />
          </Link>
        </li>
      </ol>
    </div>
  );
}
