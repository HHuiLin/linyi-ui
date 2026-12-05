"use client";

import Link from "next/link";
import { visibleProGroups } from "@/data/pro-index";
import type { ProWallFilter } from "@/components/pricing/pro-bento-wall";

export interface ProBlockIndexProps {
  /** 卡片墙当前的筛选，用来标出当前分类 */
  active: ProWallFilter;
  /** 点了「全部」或某个用途分组，页面切卡片墙并滚过去 */
  onSelect: (filter: ProWallFilter) => void;
}

// 照 shadcn `apps/v4/components/blocks-nav.tsx`（MIT）：一排文字链接，次要色，悬停和当前项用主色，隐藏的分类不渲染
const LINK_CLASS =
  "flex h-7 shrink-0 items-center justify-center rounded-sm px-4 text-center text-base font-medium text-fg-secondary transition-colors first:pl-0 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent data-[active=true]:text-fg motion-reduce:transition-none";

/** Pro 区块分类导航：全部、按用途的分组、完整单页、整站模板 */
export function ProBlockIndex({ active, onSelect }: ProBlockIndexProps) {
  const filters: { id: ProWallFilter; label: string }[] = [
    { id: "all", label: "全部" },
    ...visibleProGroups().map((group) => ({ id: group.id as ProWallFilter, label: group.label })),
  ];

  return (
    <nav aria-label="Pro 区块分类" className="relative overflow-hidden">
      <div className="flex items-center overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {filters.map((item) => {
          const isActive = item.id === active;
          return (
            <a
              key={item.id}
              href="#pro-all-wall"
              data-active={isActive}
              aria-current={isActive ? "true" : undefined}
              className={LINK_CLASS}
              onClick={(event) => {
                event.preventDefault();
                onSelect(item.id);
              }}
            >
              {item.label}
            </a>
          );
        })}
        <Link href="/blocks#pages" className={LINK_CLASS}>
          完整单页
        </Link>
        <Link href="#pro-templates" className={LINK_CLASS}>
          整站模板
        </Link>
      </div>
    </nav>
  );
}
