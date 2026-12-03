"use client";

import * as React from "react";
import { BookOpen, Feather, Layers, Palette } from "lucide-react";
import { MorphingTabs, type MorphingTabsItem } from "./component";

const ROOMS = [
  { id: "draft", label: "草稿", icon: <Feather />, eyebrow: "正在写", detail: "还没定稿的段落放在这里，改到满意再挪去规范。" },
  { id: "spec", label: "设计规范", icon: <BookOpen />, eyebrow: "共识", detail: "颜色、间距和动效的约定，所有组件照着这一份走。" },
  { id: "tokens", label: "令牌", icon: <Palette />, eyebrow: "变量", detail: "主题里的每个颜色都有名字，组件只读名字，不写色值。" },
  { id: "layers", label: "图层", icon: <Layers />, eyebrow: "结构", detail: "页面由画布、表面和浮层三层叠起来，层次靠明度区分。" },
];

function RoomPanel({ eyebrow, title, detail }: { eyebrow: string; title: string; detail: string }) {
  return (
    <div className="px-6 py-6">
      <p className="text-[11px] tracking-[0.2em] text-fg-muted">{eyebrow}</p>
      <h3 className="mt-2 font-serif text-2xl text-fg">{title}</h3>
      <p className="mt-3 max-w-md text-sm leading-6 text-fg-secondary">{detail}</p>
      <p className="mt-5 text-xs text-fg-muted">拖动标签换顺序，或按 Alt 加方向键</p>
    </div>
  );
}

function toItems(rooms: typeof ROOMS): MorphingTabsItem[] {
  return rooms.map((room) => ({
    id: room.id,
    label: room.label,
    icon: room.icon,
    content: <RoomPanel eyebrow={room.eyebrow} title={room.label} detail={room.detail} />,
  }));
}

export interface MorphingTabsDemoProps {
  closable?: boolean;
  compact?: boolean;
}

export function MorphingTabsDemo({ closable = true, compact = false }: MorphingTabsDemoProps) {
  const [rooms, setRooms] = React.useState(compact ? ROOMS.slice(0, 3) : ROOMS);
  const [value, setValue] = React.useState<string | null>("spec");
  const items = React.useMemo(() => toItems(rooms), [rooms]);

  return (
    <div className="w-full max-w-2xl">
      <MorphingTabs
        items={items}
        value={value}
        onValueChange={setValue}
        onOrderChange={(ids) => setRooms((list) => ids.flatMap((id) => list.filter((room) => room.id === id)))}
        onClose={closable ? (id) => setRooms((list) => list.filter((room) => room.id !== id)) : undefined}
        labels={{ list: "文档" }}
        panelClassName="min-h-48"
      />
      {rooms.length < ROOMS.length && closable ? (
        <button
          type="button"
          className="mt-3 text-xs text-fg-muted underline-offset-4 hover:text-fg hover:underline"
          onClick={() => {
            setRooms(compact ? ROOMS.slice(0, 3) : ROOMS);
            setValue((current) => current ?? "spec");
          }}
        >
          恢复全部标签
        </button>
      ) : null}
    </div>
  );
}
