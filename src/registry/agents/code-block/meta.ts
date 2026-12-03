import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "code-block",
  section: "agents",
  code: "A.10",
  name: "代码块容器",
  summary: "带语言标识、行号与一键复制的代码展示槽。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["lucide-react"],
  registryDependencies: [],
  params: [
    {
      key: "showLineNumbers",
      label: "显示行号",
      type: "toggle",
      defaultValue: true,
    },
  ],
  specs: [
    { label: "等宽行号与高亮", content: "支持开关行号列与指定重点行高亮，长代码自动横向滚动不撑破布局。" },
    { label: "文件与语言头部", content: "顶部展示文件名或语言标签，并提供带防抖复位的真实剪贴板复制。" },
    { label: "双主题对比", content: "全部表面、边框与重点行高亮基于语义令牌，宣纸与曜石模式无缝切换。" },
  ],
};
