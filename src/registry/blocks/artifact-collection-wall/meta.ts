import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "artifact-collection-wall",
  section: "blocks",
  code: "B.40",
  name: "器物典藏展陈墙",
  summary: "按朝代和材质筛选的错落展陈墙，点击后展开规格与考据。",
  tier: "pro",
  since: "2026-12-01",
  blockCategory: "oriental",
  stageWidth: "wide",
  dependencies: [],
  registryDependencies: ["morphing-dialog"],
  specs: [
    { label: "两级筛选", content: "朝代和材质从数据里收集，可受控。没有结果时给出空状态。" },
    { label: "错落网格", content: "卡片可占两列或两行，窄屏一律两列，避免单列过长。" },
    { label: "展开考据", content: "点击卡片变形为对话框，列出等宽规格和一段考据，关闭后焦点回到卡片。" },
  ],
};
