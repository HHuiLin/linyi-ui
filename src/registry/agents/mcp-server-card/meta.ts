import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "mcp-server-card",
  section: "agents",
  code: "A.25",
  name: "MCP 服务状态卡",
  summary: "显示一个 MCP 服务是否连上、延迟多少、提供哪些工具，断开时可以一键重连，也能复制配置片段。",
  tier: "free",
  since: "2026-12-01",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  params: [
    {
      key: "status",
      label: "连接状态",
      type: "select",
      options: [
        { value: "online", label: "已连接" },
        { value: "connecting", label: "连接中" },
        { value: "error", label: "连接失败" },
        { value: "offline", label: "未连接" },
      ],
      defaultValue: "online",
    },
  ],
  specs: [
    {
      label: "四种状态",
      content: "已连接、连接中、连接失败、未连接各有颜色与文字，连接失败时显示错误原因；状态行是 status 区域，变化会被播报。",
    },
    {
      label: "工具清单",
      content: "工具列表可折叠，展开状态可受控；每个工具显示名称与说明，长说明单行截断。",
    },
    {
      label: "操作",
      content: "非连接状态显示重连按钮，连接中禁用并转动图标；configSnippet 提供一键复制，复制后短暂显示已复制。",
    },
  ],
};
