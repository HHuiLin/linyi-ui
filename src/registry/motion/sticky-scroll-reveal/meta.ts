import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "sticky-scroll-reveal",
  section: "motion",
  code: "M.40",
  name: "吸顶滚动联动",
  summary: "左侧分段介绍随滚动推进，右侧吸顶面板同步切换画面；组件变窄时改为图文逐段堆叠。",
  tier: "free",
  since: "2026-12-01",
  stageWidth: "wide",
  dependencies: ["motion"],
  registryDependencies: [],
  specs: [
    {
      label: "分段切换",
      content: "useScroll 的进度按条目数分段，只在跨过分段时更新一次状态；activeId 可受控，onActiveChange 通知外部。",
    },
    {
      label: "按自身宽度排版",
      content: "用容器查询判断布局，放在侧栏或卡片里也能正确切换到单列堆叠，不依赖视口断点。",
    },
    {
      label: "过渡",
      content: "面板进入用 EASE_OUT、离开用 EASE_EXIT，只动 opacity 与 y；开启减弱动效时直接替换。",
    },
  ],
};
