"use client";

import * as React from "react";
import { HeroInteractiveTerminal, type TerminalTab } from "./component";

const TABS: TerminalTab[] = [
  {
    id: "install",
    label: "安装",
    title: "zsh · 安装",
    steps: [
      { id: "init", comment: "初始化组件目录", command: "npx shadcn@latest init", output: ["已写入 components.json"] },
      {
        id: "add",
        comment: "免配置直链添加组件",
        command: "npx shadcn@latest add https://linyiui.cn/r/button.json",
        output: ["写入 components/linyi/button.tsx", "已添加 linyi-theme"],
      },
      { id: "dev", command: "npm run dev", output: ["本地服务：http://localhost:3000"] },
    ],
  },
  {
    id: "config",
    label: "配置",
    title: "zsh · 配置",
    steps: [
      {
        id: "registry",
        comment: "在 components.json 声明 @linyi-ui 命名空间后",
        command: "npx shadcn@latest add @linyi-ui/copy-field",
        output: ["写入 components/linyi/copy-field.tsx"],
      },
      {
        id: "mcp",
        comment: "注册 MCP 服务",
        command: "claude mcp add linyi-ui -- node /path/to/linyi-ui/packages/mcp/src/index.mjs",
        output: ["已添加 MCP 服务 linyi-ui"],
      },
    ],
  },
  {
    id: "run",
    label: "运行",
    title: "zsh · 运行",
    steps: [
      { id: "lint", command: "npm run lint", output: ["零错误零警告"] },
      { id: "build", command: "npm run build", output: ["静态页面生成完成"] },
    ],
  },
];

export function HeroInteractiveTerminalDemo({ compact = false }: { compact?: boolean }) {
  const [notice, setNotice] = React.useState("");

  return (
    <div className="w-full bg-canvas">
      <HeroInteractiveTerminal
        badge="CLI 1.4 · 开源"
        title="三条命令接入整套组件"
        description="源码直接写进项目，主题变量与依赖一并声明。终端里按顺序执行即可在本地看到效果。"
        highlights={compact ? [] : ["组件源码归你所有，可自由修改", "四套主题预设共用一套语义变量", "MCP 服务让代理读懂组件契约"]}
        primaryAction={{ label: "开始使用", onClick: () => setNotice("已点击开始使用") }}
        secondaryAction={{ label: "查看源码", onClick: () => setNotice("已点击查看源码") }}
        tabs={TABS}
        onCopy={({ ok }) => setNotice(ok ? "命令已复制" : "复制失败")}
      />
      <p role="status" aria-live="polite" className="sr-only">
        {notice}
      </p>
    </div>
  );
}
