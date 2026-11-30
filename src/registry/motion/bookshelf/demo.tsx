"use client";

import { Bookshelf, type BookshelfItem } from "./component";

const DEMO_BOOKS: BookshelfItem[] = [
  {
    id: "optics",
    spine: "OPTICS",
    title: "光学折射",
    subtitle: "曲面法线与边缘菲涅尔亮边规范",
    year: "2026",
    pages: 148,
    color: "#22221F",
    fg: "#F5F4EE",
  },
  {
    id: "grid",
    spine: "GRID",
    title: "网格规范",
    subtitle: "20px 同心圆角与 1px 发丝边界",
    year: "2026",
    pages: 112,
    color: "#DDD8CC",
    fg: "#161614",
  },
  {
    id: "glass",
    spine: "GLASS",
    title: "液态玻璃",
    subtitle: "薄液态玻璃主按钮与 1px 边框流光",
    year: "2026",
    pages: 164,
    color: "#C23B26",
    fg: "#FFFFFF",
  },
  {
    id: "type",
    spine: "TYPE",
    title: "排版系统",
    subtitle: "无衬线正体、衬线斜体与等宽数字",
    year: "2026",
    pages: 128,
    color: "#36342F",
    fg: "#F5F4EE",
  },
  {
    id: "spring",
    spine: "SPRING",
    title: "弹簧物理",
    subtitle: "阻尼校准与无过冲交互曲线",
    year: "2026",
    pages: 96,
    color: "#B8B2A4",
    fg: "#161614",
  },
];

export interface BookshelfDemoProps {
  compact?: boolean;
  stage?: boolean;
}

export function BookshelfDemo({ compact = false, stage = false }: BookshelfDemoProps) {
  return (
    <div className={stage ? "flex h-full w-full items-center justify-center" : "flex flex-col items-center gap-2"}>
      <Bookshelf
        books={DEMO_BOOKS}
        defaultActiveIndex={2}
        compact={compact}
        showDetails={!compact}
      />
      {!compact && (
        <span className="font-mono-num text-[11px] text-fg-muted">
          点击书脊或使用方向键切换
        </span>
      )}
    </div>
  );
}
