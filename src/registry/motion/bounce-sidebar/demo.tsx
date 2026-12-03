"use client";

import * as React from "react";
import { BookOpen, Boxes, History, LayoutTemplate, Sparkles } from "lucide-react";
import { BounceSidebar, type BounceSidebarItem } from "./component";

const SECTIONS: BounceSidebarItem[] = [
  { id: "overview", label: "概览", icon: <BookOpen /> },
  { id: "components", label: "组件", icon: <Boxes /> },
  { id: "motion", label: "动效", icon: <Sparkles /> },
  { id: "templates", label: "模板", icon: <LayoutTemplate /> },
  { id: "changelog", label: "更新记录", icon: <History /> },
];

export interface BounceSidebarDemoProps {
  orientation?: "vertical" | "horizontal";
  tone?: "accent" | "seal";
  compact?: boolean;
}

export function BounceSidebarDemo({ orientation = "vertical", tone = "accent", compact = false }: BounceSidebarDemoProps) {
  const [active, setActive] = React.useState("components");
  const items = compact ? SECTIONS.slice(0, 4) : SECTIONS;
  return (
    <div className="flex w-full items-center justify-center">
      <BounceSidebar
        items={items}
        value={active}
        onValueChange={setActive}
        orientation={orientation}
        tone={tone}
        aria-label="文档分区"
        className={orientation === "vertical" ? "w-44" : "max-w-full"}
      />
    </div>
  );
}
