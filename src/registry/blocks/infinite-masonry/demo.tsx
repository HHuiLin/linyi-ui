"use client";

import * as React from "react";
import { InfiniteMasonry } from "./component";

interface Shot {
  id: number;
  title: string;
  author: string;
  height: number;
  tone: number;
  tag: string;
}

const TITLES = ["晨雾里的车站", "旧书店的窗", "雨后的石阶", "海边的灯塔", "山间小屋", "夜市一角", "银杏大道", "老街的猫", "湖面倒影", "屋顶花园", "站台长椅", "落日码头"];
const AUTHORS = ["林夕", "阿砚", "知秋", "南乔", "青禾", "远山"];
const TAGS = ["城市", "自然", "人文", "建筑"];
const TOTAL = 60;
const PAGE = 12;

/** 固定种子的伪随机，服务端和客户端算出来一样 */
function seeded(n: number) {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function makePage(start: number): Shot[] {
  return Array.from({ length: PAGE }, (_, i) => {
    const id = start + i;
    return {
      id,
      title: TITLES[id % TITLES.length],
      author: AUTHORS[id % AUTHORS.length],
      height: 140 + Math.round(seeded(id) * 160),
      tone: (id % 8) + 1,
      tag: TAGS[id % TAGS.length],
    };
  });
}

export interface InfiniteMasonryDemoProps {
  /** 第二页演示一次加载失败 */
  failOnce?: boolean;
  compact?: boolean;
}

export function InfiniteMasonryDemo({ failOnce = false, compact = false }: InfiniteMasonryDemoProps) {
  const [items, setItems] = React.useState<Shot[]>(() => makePage(0));
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const failed = React.useRef(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    await new Promise((r) => setTimeout(r, 900));
    if (failOnce && !failed.current && items.length >= PAGE * 2) {
      failed.current = true;
      setLoading(false);
      setError("这一页没加载出来");
      return;
    }
    setItems((list) => [...list, ...makePage(list.length)]);
    setLoading(false);
  }, [failOnce, items.length]);

  return (
    <div className="w-full max-w-4xl">
      <InfiniteMasonry
        items={items}
        getItemKey={(item) => item.id}
        estimateSize={(item) => item.height + 56}
        hasMore={items.length < TOTAL}
        loading={loading}
        error={error}
        onRetry={() => void load()}
        onLoadMore={load}
        minColumnWidth={compact ? 150 : 190}
        ariaLabel="灵感图库"
        className={compact ? "h-[340px] rounded-2xl" : "h-[520px] rounded-2xl"}
        renderItem={(item) => (
          <div className="overflow-hidden rounded-2xl border border-line bg-surface">
            <div
              aria-hidden
              className="w-full"
              style={{
                height: item.height,
                background: `linear-gradient(160deg, var(--chart-${item.tone}), var(--chart-${(item.tone % 8) + 1}))`,
                opacity: 0.85,
              }}
            />
            <div className="px-3 py-2.5">
              <p className="truncate text-sm font-medium text-fg">{item.title}</p>
              <p className="flex justify-between text-xs text-fg-muted">
                <span>{item.author}</span>
                <span>{item.tag}</span>
              </p>
            </div>
          </div>
        )}
      />
    </div>
  );
}
