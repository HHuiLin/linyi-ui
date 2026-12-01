"use client";

import * as React from "react";
import { McpServerCard, type McpServerStatus } from "./component";

export interface McpServerCardDemoProps {
  status?: McpServerStatus;
  compact?: boolean;
}

const TOOLS = [
  { name: "search_components", description: "按场景或名称检索组件" },
  { name: "get_component", description: "读取属性契约与源码" },
  { name: "list_presets", description: "列出主题预设与密度变量" },
  { name: "get_design_rules", description: "读取设计与写作规范" },
];

const CONFIG = `{
  "mcpServers": {
    "linyi-ui": { "command": "npx", "args": ["-y", "@linyi-ui/mcp"] }
  }
}`;

export function McpServerCardDemo({ status: initial = "online", compact = false }: McpServerCardDemoProps) {
  const [status, setStatus] = React.useState<McpServerStatus>(initial);
  const timer = React.useRef<number | null>(null);

  React.useEffect(() => setStatus(initial), [initial]);
  React.useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  return (
    <McpServerCard
      className="max-w-[380px]"
      name="linyi-ui"
      transport="stdio"
      status={status}
      latencyMs={38}
      tools={TOOLS}
      defaultToolsOpen={!compact}
      errorMessage="进程退出（code 1）：找不到 node，请检查 PATH。"
      configSnippet={compact ? undefined : CONFIG}
      onReconnect={() => {
        setStatus("connecting");
        timer.current = window.setTimeout(() => setStatus("online"), 1200);
      }}
    />
  );
}
