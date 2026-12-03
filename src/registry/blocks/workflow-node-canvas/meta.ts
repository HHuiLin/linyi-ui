import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "workflow-node-canvas",
  section: "blocks",
  code: "B.35",
  name: "代理工作流画布",
  summary: "触发、模型、工具、分支四类节点与贝塞尔连线，支持缩放平移、上下游高亮和模拟运行。",
  tier: "pro",
  since: "2026-12-01",
  blockCategory: "ai",
  stageWidth: "wide",
  dependencies: ["lucide-react"],
  registryDependencies: [],
  specs: [
    { label: "拖拽不重渲染", content: "拖动节点和平移画布时只改 transform 与路径，松手才写回坐标并回调。" },
    { label: "上下游高亮", content: "点击节点后，沿连线标出上游与下游，其余节点降低不透明度。" },
    { label: "模拟运行", content: "按入度顺序逐步切换待命、运行中与完成，可随时停止。" },
  ],
};
