import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "chain-of-thought",
  section: "agents",
  code: "A.21",
  name: "流式思考折叠条",
  summary: "模型思考时展开并实时计时，思考结束后自动收起成一行「思考了几秒」，点开可回看每一步。",
  tier: "free",
  since: "2026-12-01",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  params: [
    {
      key: "status",
      label: "状态",
      type: "select",
      options: [
        { value: "auto", label: "自动演示" },
        { value: "idle", label: "待开始" },
        { value: "streaming", label: "流式中" },
        { value: "done", label: "已完成" },
        { value: "error", label: "出错" },
      ],
      defaultValue: "auto",
    },
  ],
  specs: [
    {
      label: "四态契约",
      content: "status 取 idle、streaming、done、error；流式时自动展开，完成后自动收起，出错时保持展开，open 可受控。",
    },
    {
      label: "计时不重渲染",
      content: "流式中每 100ms 直接改写计时文字，React 不参与；完成后显示 durationMs 换算的总耗时。",
    },
    {
      label: "步骤与读屏",
      content: "每步带完成、进行中、出错、未开始四种标记，读屏读出状态文字；完成与出错时通过 aria-live 播报。",
    },
  ],
};
