import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "feature-scroll-story",
  section: "blocks",
  code: "B.24",
  name: "吸顶特性叙事节",
  summary: "左侧产品能力分节随滚动前进，右侧吸顶面板同步切换，顶部章节导航可点击定位。",
  tier: "pro",
  since: "2026-12-01",
  blockCategory: "marketing",
  stageWidth: "wide",
  dependencies: ["motion"],
  registryDependencies: ["sticky-scroll-reveal"],
  specs: [
    { label: "吸顶联动", content: "组合 sticky-scroll-reveal，只在跨过分段时更新一次高亮，面板切换只动透明度与位移。" },
    { label: "章节定位", content: "顶部导航点击后把对应分节滚到容器中部，减弱动效时直接跳转，不做平滑滚动。" },
    { label: "面板可操作", content: "每段面板由属性传入，可放开关、按钮等真实控件；窄屏改为图文堆叠，不吸顶。" },
  ],
};
