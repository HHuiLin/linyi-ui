import type { RegistryMeta } from "@/registry/types";

export const meta: RegistryMeta = {
  slug: "hero-showcase-scroll",
  section: "blocks",
  code: "B.21",
  name: "视差舞台首屏",
  summary: "居中标题与双按钮的营销首屏，下方浏览器样机随滚动由微倾归平。",
  tier: "pro",
  since: "2026-12-01",
  blockCategory: "marketing",
  stageWidth: "wide",
  dependencies: ["lucide-react", "motion"],
  registryDependencies: ["device-mockup"],
  specs: [
    { label: "滚动驱动舞台", content: "useScroll 读取舞台进入视口的进度，useTransform 换算为俯仰角、缩放与下沉，只改 transform。" },
    { label: "可换舞台内容", content: "样机屏幕放任意界面；可传滚动容器，嵌在面板或预览框里也能联动。" },
    { label: "首屏直接可见", content: "标题与按钮没有入场淡入，减弱动效时舞台直接放平，不随滚动变化。" },
  ],
};
