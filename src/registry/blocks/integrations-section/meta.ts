import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "integrations-section",
  section: "blocks",
  code: "B.57",
  name: "集成分节",
  summary: "集成方格按类别筛选、能搜索；悬停或聚焦时翻出说明，触屏点按翻出；最后一格是「申请接入」。",
  tier: "pro",
  since: "2026-12-06",
  blockCategory: "marketing",
  stageWidth: "wide",
  dependencies: ["lucide-react"],
  registryDependencies: ["input"],
  specs: [
    { label: "筛选与搜索", content: "类别胶囊和搜索同时生效，搜索匹配名字和说明；结果数用隐藏的播报句告诉读屏。" },
    { label: "翻出说明", content: "悬停、键盘聚焦时说明替换类别淡入，触屏点按切换；说明同时挂在按钮的描述上，读屏不用翻也能听到。" },
    { label: "申请接入", content: "最后一格是虚线框的「申请接入」；没有匹配时空状态给出「清空筛选」和同一个入口。" },
  ],
};
