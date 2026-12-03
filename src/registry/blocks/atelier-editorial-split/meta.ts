import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "atelier-editorial-split",
  section: "blocks",
  code: "B.42",
  name: "品牌叙事对页区块",
  summary: "左侧装裱画心与矿物色号，右侧品牌故事和器物参数。",
  tier: "pro",
  since: "2026-12-01",
  blockCategory: "oriental",
  stageWidth: "wide",
  dependencies: [],
  registryDependencies: ["gongbi-frame"],
  specs: [
    { label: "装裱画心", content: "画心放在绢本画框里，落款显示当前矿物色的名称和色号。" },
    { label: "色号可切换", content: "矿物色由数据传入，选中项可受控。色块使用调用方给的变量。" },
    { label: "窄屏上下排", content: "宽时左右对页，窄时画框在上、正文和参数在下。" },
  ],
};
