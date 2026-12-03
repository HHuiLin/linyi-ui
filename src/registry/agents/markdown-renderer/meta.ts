import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "markdown-renderer",
  section: "agents",
  code: "A.19",
  name: "流式文档渲染器",
  summary: "专为大模型流式输出设计的无闪烁 Markdown 渲染器，支持标题、列表、表格、安全链接并复用 CodeBlock 代码块。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["class-variance-authority", "lucide-react"],
  registryDependencies: ["cn", "linyi-theme", "code-block"],
  params: [
    {
      key: "streaming",
      label: "流式演播",
      type: "toggle",
      defaultValue: false,
    },
    {
      key: "compact",
      label: "紧凑字号",
      type: "toggle",
      defaultValue: false,
    },
  ],
  specs: [
    {
      label: "块级记忆化防闪烁",
      content: "将文档拆分为稳定块级节点并按块缓存，流式追加内容仅增量更新末尾块，历史代码块与表格不重复挂载。",
    },
    {
      label: "安全链接与表格",
      content: "内置协议白名单过滤危险链接；GFM 表格自动包裹横向滚动容器，窄屏不撑破布局。",
    },
    {
      label: "代码块无缝复用",
      content: "围栏代码块（含流式未闭合状态）自动委托给 CodeBlock 渲染，自带语言标识与一键复制。",
    },
  ],
};
