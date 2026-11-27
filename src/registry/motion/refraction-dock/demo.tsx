"use client";

import { useState } from "react";
import { Command, Home, Layers, SlidersHorizontal, Sparkles, Terminal } from "lucide-react";
import { RefractionDock, type RefractionDockItem } from "./component";

const ALL_ITEMS: RefractionDockItem[] = [
  { id: "home", label: "首页", icon: <Home className="w-4 h-4" /> },
  { id: "layers", label: "材质", icon: <Layers className="w-4 h-4" /> },
  { id: "motion", label: "动效", icon: <Sparkles className="w-4 h-4" /> },
  { id: "tune", label: "参数", icon: <SlidersHorizontal className="w-4 h-4" /> },
  { id: "cli", label: "CLI", icon: <Terminal className="w-4 h-4" /> },
  { id: "cmd", label: "搜索", icon: <Command className="w-4 h-4" /> },
];

export interface RefractionDockDemoProps {
  magnify?: number;
  distance?: number;
  compact?: boolean;
}

export function RefractionDockDemo({
  magnify = 1.38,
  distance = 120,
  compact = false,
}: RefractionDockDemoProps) {
  const [activeId, setActiveId] = useState("layers");
  const activeItem = ALL_ITEMS.find((item) => item.id === activeId) ?? ALL_ITEMS[0];

  if (compact) {
    return (
      <div className="pt-7 pb-3 px-2 flex items-center justify-center">
        <RefractionDock
          items={ALL_ITEMS.slice(0, 5)}
          activeId={activeId === "cmd" ? "layers" : activeId}
          onActiveChange={setActiveId}
          magnification={Math.min(magnify, 1.34)}
          distance={distance}
          baseSize={32}
          gap={6}
          className="px-2.5 py-1.5"
        />
      </div>
    );
  }

  return (
    <div className="pt-10 pb-4 px-4 flex flex-col items-center justify-center gap-4">
      <RefractionDock
        items={ALL_ITEMS}
        activeId={activeId}
        onActiveChange={setActiveId}
        magnification={magnify}
        distance={distance}
        baseSize={38}
        gap={10}
      />
      <span className="font-mono-num text-[11px] text-fg-muted">
        当前选中：{activeItem.label} · 移动指针体验余弦感应放大
      </span>
    </div>
  );
}
