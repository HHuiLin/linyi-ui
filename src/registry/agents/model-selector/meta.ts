import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "model-selector",
  section: "agents",
  code: "A.14",
  name: "模型参数切换器",
  summary: "展示上下文窗口与响应档位的模型选择器，内置温度与输出长度调节滑块。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["lucide-react"],
  registryDependencies: [],
  specs: [
    { label: "单选模型列表", content: "采用 radiogroup 语义组织模型项，清晰对齐上下文长度与速度档位。" },
    { label: "内联参数调节", content: "底部集成温度（0.0–1.0）与最大输出 Token 滑块，实时回显等宽数值。" },
    { label: "紧凑状态回显", content: "支持在对话输入栏内以紧凑卡片展示当前激活模型与参数。" },
  ],
};
