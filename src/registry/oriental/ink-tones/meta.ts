import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "ink-tones",
  section: "oriental",
  code: "E.17",
  name: "墨分五色",
  summary: "焦、浓、重、淡、清五级墨色主题令牌，浅色为宣纸上的墨，深色反转为端砚上的月白，文字与描边层级都从中取色。",
  tier: "free",
  since: "2026-11-27",
  dependencies: [],
  registryDependencies: ["linyi-theme"],
  params: [{ key: "specimen", label: "文字层级示例", type: "toggle", defaultValue: true }],
  specs: [
    { label: "令牌", content: "--ink-1 至 --ink-5 与 --ink-paper 写入主题，Tailwind 可直接用 text-ink-1、bg-ink-5、border-ink-3。" },
    { label: "双主题", content: "浅色从焦墨到清墨逐级变浅；深色整体反转为月白色阶，层级关系保持不变。" },
    { label: "用法", content: "焦墨做标题与主操作，浓墨做正文，重墨做次要文字与描边，淡墨做说明，清墨做分隔与底纹。" },
  ],
};
