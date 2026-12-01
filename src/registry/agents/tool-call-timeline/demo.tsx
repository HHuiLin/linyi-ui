"use client";

import * as React from "react";
import { ToolCallTimeline, type ToolCall } from "./component";

export interface ToolCallTimelineDemoProps {
  live?: boolean;
  compact?: boolean;
}

const CALLS: ToolCall[] = [
  { id: "1", name: "search_components", startMs: 0, durationMs: 420, status: "success", input: { query: "抽屉" }, output: ["sheet", "drawer"] },
  { id: "2", name: "get_component", startMs: 460, durationMs: 380, status: "success", input: { slug: "drawer" }, output: { props: 9 } },
  { id: "3", name: "get_design_rules", startMs: 480, durationMs: 610, status: "success", input: { topic: "motion" } },
  { id: "4", name: "read_file", startMs: 1150, durationMs: 230, status: "error", input: { path: "src/legacy.tsx" }, output: "文件不存在" },
  { id: "5", name: "write_file", startMs: 1420, status: "running", input: { path: "src/components/drawer.tsx" } },
];

export function ToolCallTimelineDemo({ live = true, compact = false }: ToolCallTimelineDemoProps) {
  const [now, setNow] = React.useState(2100);

  React.useEffect(() => {
    if (!live) return;
    const id = window.setInterval(() => setNow((n) => (n >= 3400 ? 1500 : n + 100)), 120);
    return () => window.clearInterval(id);
  }, [live]);

  return (
    <ToolCallTimeline
      className="max-w-[480px]"
      calls={compact ? CALLS.slice(0, 3) : CALLS}
      nowMs={live ? now : 2100}
      title="本轮工具调用"
    />
  );
}
