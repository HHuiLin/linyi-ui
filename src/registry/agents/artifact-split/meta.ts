import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "artifact-split",
  section: "agents",
  code: "A.15",
  name: "产物分屏预览",
  summary: "左侧指令记录与右侧实时预览 / 源码切换的产物面板，支持多版本对比。",
  tier: "free",
  since: "2026-11-27",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: [],
  specs: [
    { label: "版本切换", content: "顶部提供 v1 / v2 胶囊切换，同步更新右侧组件渲染状态与对应源码。" },
    { label: "预览与源码双视图", content: "右侧通过弹簧胶囊在实时渲染画布与暖曜石代码块之间平滑切换。" },
    { label: "响应式分栏", content: "桌面端左右 5:7 分栏，窄屏自动改为上下堆叠。" },
  ],
};
