import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "logo-marquee-wall",
  section: "blocks",
  code: "B.23",
  name: "双轨标识与指标带",
  summary: "两条反向滚动的标识跑马灯，下方 4 列等宽数字信任指标。",
  tier: "pro",
  since: "2026-12-01",
  blockCategory: "marketing",
  stageWidth: "wide",
  dependencies: [],
  registryDependencies: ["marquee"],
  specs: [
    { label: "双轨反向", content: "组合 marquee，两轨方向相反；悬停或键盘聚焦时暂停，减弱动效时停住。" },
    { label: "自动分轨", content: "只传一组标识时，数量不少于 6 个会对半分到两轨，较少时两轨共用一组。" },
    { label: "等宽指标", content: "指标用 dl 语义与等宽数字排列，窄屏 2 列、宽屏 4 列，以 1px 细线分隔。" },
  ],
};
